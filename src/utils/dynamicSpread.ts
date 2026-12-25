'use client';
import { useSyncExternalStore } from 'react';
import { PX_PER_RADIAN_1080, type Spread } from './crosshairGeometry';
import { WEAPONS, type WeaponStats } from '../data/weapons';

const ACCELERATE = 5.5;
const FRICTION = 5.2;
const STOP_SPEED = 80;
const GRAVITY = 800;
const JUMP_SPEED = 301.993;
const WALK_FRACTION = 0.52;
const CROUCH_FRACTION = 0.34;
const MOVE_INACCURACY_START = 0.34;
const MOVE_INACCURACY_FULL = 0.95;
const KICK_MAX = 25;
const KICK_RECOVERY = 42;

interface Inputs {
    move: boolean;
    walk: boolean;
    crouch: boolean;
    fire: boolean;
}

interface State {
    enabled: boolean;
    weaponId: string;
    spread: Spread;
}

const listeners = new Set<() => void>();
const inputs: Inputs = { move: false, walk: false, crouch: false, fire: false };
let frame = 0;
let lastTime = 0;
let lastShot = -Infinity;
let shotQueued = false;
let jumpQueued = false;
let airborne = false;
let height = 0;
let verticalSpeed = 0;
let speed = 0;
let penalty = 0;
let recoilIndex = 0;
let kick = 0;

const weaponById = (id: string): WeaponStats => WEAPONS.find(w => w.id === id) ?? WEAPONS[0];

const DEFAULT_WEAPON = 'weapon_ak47';

export function restingSpread(weaponId: string = DEFAULT_WEAPON): Spread {
    const w = weaponById(weaponId);
    return { penalty: w.stand, movement: 0, weaponSpread: w.spread, kick: 0, stanceGap: 0 };
}

export function runningSpread(weaponId: string): Spread {
    const w = weaponById(weaponId);
    return { penalty: w.stand + w.fire, movement: w.move, weaponSpread: w.spread, kick: KICK_MAX, stanceGap: 2 };
}

let state: State = { enabled: false, weaponId: DEFAULT_WEAPON, spread: restingSpread(DEFAULT_WEAPON) };

function emit(next: State) {
    state = next;
    listeners.forEach(l => l());
}

function resetSimulation() {
    speed = 0;
    penalty = weaponById(state.weaponId).stand;
    recoilIndex = 0;
    kick = 0;
    airborne = false;
    height = 0;
    verticalSpeed = 0;
    shotQueued = false;
    jumpQueued = false;
    lastShot = -Infinity;
}

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

function recoveryTime(w: WeaponStats, crouching: boolean) {
    if (airborne) return w.recoveryCrouch * 4;
    const first = crouching ? w.recoveryCrouch : w.recoveryStand;
    const final = crouching ? w.recoveryCrouchFinal : w.recoveryStandFinal;
    if (final === -1) return first;
    const bullets = w.recoveryEndBullet - w.recoveryStartBullet;
    const t = bullets > 0 ? clamp01((Math.trunc(recoilIndex) - w.recoveryStartBullet) / bullets) : 1;
    return lerp(first, final, t);
}

function airInaccuracy(w: WeaponStats) {
    if (!airborne) return 0;
    const full = Math.sqrt(JUMP_SPEED);
    const t = (Math.sqrt(Math.abs(verticalSpeed)) - full * 0.25) / (full * 0.75);
    return Math.min(Math.max(lerp(w.jumpApex, w.jumpInitial, t), 0), w.jumpInitial * 2);
}

function stepSimulation(w: WeaponStats, dt: number, now: number): Spread {
    const crouching = inputs.crouch;

    if (jumpQueued && !airborne) {
        airborne = true;
        height = 0;
        verticalSpeed = JUMP_SPEED;
    } else if (airborne) {
        height += verticalSpeed * dt - (GRAVITY * dt * dt) / 2;
        verticalSpeed -= GRAVITY * dt;
        if (height <= 0) {
            airborne = false;
            penalty += w.land * JUMP_SPEED;
            verticalSpeed = 0;
        }
    }
    jumpQueued = false;

    const steady = airborne ? w.stand + w.jump : crouching ? w.crouch : w.stand;
    penalty = steady > penalty
        ? steady
        : steady + (penalty - steady) * Math.exp((-dt * Math.LN10) / recoveryTime(w, crouching));

    if (now - lastShot > w.cycleTime * 1000 + 1000 / 64) {
        recoilIndex *= Math.exp(-2 * Math.LN10 * dt);
        if (recoilIndex < 0.1) recoilIndex = 0;
    }
    kick = Math.max(0, kick - KICK_RECOVERY * dt);

    if (!airborne) {
        const target = !inputs.move ? 0
            : crouching ? w.maxSpeed * CROUCH_FRACTION
            : inputs.walk ? w.maxSpeed * WALK_FRACTION
            : w.maxSpeed;
        if (speed > target) {
            speed = Math.max(target, speed - Math.max(speed, STOP_SPEED) * FRICTION * dt);
        } else {
            speed = Math.min(target, speed + ACCELERATE * target * dt);
        }
    }
    const start = w.maxSpeed * MOVE_INACCURACY_START;
    const full = w.maxSpeed * MOVE_INACCURACY_FULL;
    const scale = clamp01((speed - start) / (full - start));
    const walking = inputs.walk && !crouching;
    const moveInaccuracy = scale > 0 ? (walking ? scale : Math.pow(scale, 0.25)) * w.move : 0;

    if ((inputs.fire || shotQueued) && w.fire > 0 && now - lastShot >= w.cycleTime * 1000) {
        penalty += w.fire;
        recoilIndex += 1;
        kick = Math.min(KICK_MAX, kick + Math.trunc(w.recoil) / 3.5);
        lastShot = now;
    }
    shotQueued = false;

    return {
        penalty,
        movement: moveInaccuracy + airInaccuracy(w),
        weaponSpread: w.spread,
        kick,
        stanceGap: airborne ? 4 : crouching ? -2 : speed > 100 ? 2 : 0,
    };
}

const px = (radians: number) => Math.round(PX_PER_RADIAN_1080 * radians);

function looksDifferent(a: Spread, b: Spread) {
    return px(a.penalty) !== px(b.penalty)
        || px(a.movement) !== px(b.movement)
        || px(a.penalty + a.movement + a.weaponSpread) !== px(b.penalty + b.movement + b.weaponSpread)
        || Math.round(a.kick) !== Math.round(b.kick)
        || a.stanceGap !== b.stanceGap;
}

function tick(now: number) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    const spread = stepSimulation(weaponById(state.weaponId), dt, now);
    if (looksDifferent(spread, state.spread)) emit({ ...state, spread });
    frame = requestAnimationFrame(tick);
}

export function setDynamicPreview(enabled: boolean) {
    if (enabled === state.enabled) return;
    cancelAnimationFrame(frame);
    resetSimulation();
    if (enabled) {
        emit({ ...state, enabled: true });
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
    } else {
        Object.assign(inputs, { move: false, walk: false, crouch: false, fire: false });
        emit({ ...state, enabled: false, spread: restingSpread(state.weaponId) });
    }
}

export function setWeapon(weaponId: string) {
    emit({ ...state, weaponId, spread: restingSpread(weaponId) });
    resetSimulation();
}

export function setInput(input: keyof Inputs, value: boolean) {
    inputs[input] = value;
}

export function fireShot() {
    shotQueued = true;
}

export function jump() {
    jumpQueued = true;
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0) setDynamicPreview(false);
    };
}

const serverState: State = { enabled: false, weaponId: DEFAULT_WEAPON, spread: restingSpread(DEFAULT_WEAPON) };

export function useDynamicPreview(): State {
    return useSyncExternalStore(subscribe, () => state, () => serverState);
}
