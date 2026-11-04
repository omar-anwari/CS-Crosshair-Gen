'use client';
import { useSyncExternalStore } from 'react';
import type { Spread } from './crosshairGeometry';
import { WEAPONS, type WeaponStats } from '../data/weapons';

const PX_PER_RADIAN_1080 = 720;
const ACCELERATE = 5.5; // sv_accelerate
const FRICTION = 5.2; // sv_friction
const STOP_SPEED = 80; // sv_stopspeed
const WALK_FRACTION = 0.52;
const CROUCH_FRACTION = 0.34;
const MOVE_INACCURACY_START = 0.34;
const MOVE_INACCURACY_FULL = 0.95;

export interface Inputs {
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
let speed = 0;
let penalty = 0;

export const weaponById = (id: string): WeaponStats => WEAPONS.find(w => w.id === id) ?? WEAPONS[0];

const DEFAULT_WEAPON = 'weapon_ak47';

function baseInaccuracy(w: WeaponStats, crouching: boolean) {
    return (crouching ? w.crouch : w.stand) + w.spread;
}

export function restingSpread(weaponId: string): Spread {
    return { move: PX_PER_RADIAN_1080 * baseInaccuracy(weaponById(weaponId), false), shot: 0 };
}

export function maxSpreadPx(weaponId: string): number {
    const w = weaponById(weaponId);
    return PX_PER_RADIAN_1080 * (baseInaccuracy(w, false) + w.move + w.fire);
}

let state: State = { enabled: false, weaponId: DEFAULT_WEAPON, spread: restingSpread(DEFAULT_WEAPON) };

function emit(next: State) {
    state = next;
    listeners.forEach(l => l());
}

export function resetSimulation() {
    speed = 0;
    penalty = 0;
    shotQueued = false;
    lastShot = -Infinity;
}

export function stepSimulation(w: WeaponStats, dt: number, now: number): Spread {
    const crouching = inputs.crouch;
    const recovery = crouching ? w.recoveryCrouch : w.recoveryStand;

    penalty *= Math.exp((-dt * Math.LN10) / recovery);

    const target = !inputs.move ? 0
        : crouching ? w.maxSpeed * CROUCH_FRACTION
        : inputs.walk ? w.maxSpeed * WALK_FRACTION
        : w.maxSpeed;
    if (speed > target) {
        speed = Math.max(target, speed - Math.max(speed, STOP_SPEED) * FRICTION * dt);
    } else {
        speed = Math.min(target, speed + ACCELERATE * target * dt);
    }
    const start = w.maxSpeed * MOVE_INACCURACY_START;
    const full = w.maxSpeed * MOVE_INACCURACY_FULL;
    const scale = Math.min(Math.max((speed - start) / (full - start), 0), 1);
    const moveInaccuracy = scale > 0 ? Math.pow(scale, 0.25) * w.move : 0;

    if ((inputs.fire || shotQueued) && w.fire > 0 && now - lastShot >= w.cycleTime * 1000) {
        penalty += w.fire;
        lastShot = now;
    }
    shotQueued = false;

    return {
        move: PX_PER_RADIAN_1080 * (baseInaccuracy(w, crouching) + moveInaccuracy),
        shot: PX_PER_RADIAN_1080 * penalty,
    };
}

function tick(now: number) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    const spread = stepSimulation(weaponById(state.weaponId), dt, now);
    const moved = Math.round(spread.move) !== Math.round(state.spread.move)
        || Math.round(spread.shot) !== Math.round(state.spread.shot)
        || Math.round(spread.move + spread.shot) !== Math.round(state.spread.move + state.spread.shot);
    if (moved) emit({ ...state, spread });
    frame = requestAnimationFrame(tick);
}

export function setDynamicPreview(enabled: boolean) {
    if (enabled === state.enabled) return;
    cancelAnimationFrame(frame);
    resetSimulation();
    if (enabled) {
        state = { ...state, enabled: true };
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
    } else {
        Object.assign(inputs, { move: false, walk: false, crouch: false, fire: false });
        emit({ ...state, enabled: false, spread: restingSpread(state.weaponId) });
    }
}

export function setWeapon(weaponId: string) {
    resetSimulation();
    emit({ ...state, weaponId, spread: restingSpread(weaponId) });
}

export function setInput(input: keyof Inputs, value: boolean) {
    inputs[input] = value;
}

export function fireShot() {
    shotQueued = true;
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
