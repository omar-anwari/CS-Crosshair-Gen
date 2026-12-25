import type { CrosshairConfig } from '../types/crosshair';
import { OUTLINE_MODES, PREVIEW_SCREEN_HEIGHT } from './crosshairParser';

export type Primitive = { alpha: number } & (
    | { kind: 'rect'; x: number; y: number; w: number; h: number }
    | { kind: 'path'; d: string }
);

export interface Spread {
    penalty: number;
    movement: number;
    weaponSpread: number;
    kick: number;
    stanceGap: number;
}

export const NO_SPREAD: Spread = { penalty: 0, movement: 0, weaponSpread: 0, kick: 0, stanceGap: 0 };

export const PX_PER_RADIAN_1080 = 720;

export function groupByAlpha(prims: Primitive[]): [number, Primitive[]][] {
    const groups = new Map<number, Primitive[]>();
    for (const p of prims) groups.set(p.alpha, [...(groups.get(p.alpha) ?? []), p]);
    return Array.from(groups.entries());
}

interface CrosshairGeometry {
    outlines: Primitive[];
    fills: Primitive[];
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const smoothstep = (from: number, to: number, v: number) => {
    const t = clamp((v - from) / (to - from), 0, 1);
    return t * t * (3 - 2 * t);
};

const SPREAD_LIMIT_BASE = 64;

function limitSpread(px: number, limit: number) {
    const soft = limit * 0.75;
    if (px <= soft) return px;
    return limit - (limit - soft) * Math.exp(-(px - soft) / (limit - soft));
}

export function getCrosshairGeometry(
    config: CrosshairConfig,
    cx: number,
    cy: number,
    zoom = 1,
    spread: Spread = NO_SPREAD
): CrosshairGeometry {
    const fills: Primitive[] = [];
    const outlines: Primitive[] = [];

    const res = PREVIEW_SCREEN_HEIGHT / (config.screenHeight || PREVIEW_SCREEN_HEIGHT);
    const px = (v: number) => (v === 0 ? 0 : Math.sign(v) * Math.max(1, Math.round(Math.abs(v) * res)));

    const thickness = px(config.thickness);
    const length = px(config.length);
    const gap = px(config.gap);
    const even = thickness % 2 === 0;
    const before = Math.ceil(thickness / 2);
    const after = thickness - before;
    const ringOffset = even ? 0 : -0.5;

    const outlined = config.outlineMode !== OUTLINE_MODES.NONE;
    const outlineBefore = outlined ? 1 : 0;
    const outlineAfter = config.outlineMode === OUTLINE_MODES.FULL ? 1 : 0;

    const originX = Math.round(cx);
    const originY = Math.round(cy);

    const rect = (x1: number, y1: number, x2: number, y2: number, alpha = 1) => {
        const add = (list: Primitive[], l: number, t: number, r: number, b: number) =>
            list.push({ kind: 'rect', x: originX + l * zoom, y: originY + t * zoom, w: (r - l) * zoom, h: (b - t) * zoom, alpha });
        add(fills, x1, y1, x2, y2);
        if (outlined) add(outlines, x1 - outlineBefore, y1 - outlineBefore, x2 + outlineAfter, y2 + outlineAfter);
    };

    const point = (r: number, angle: number) =>
        `${(originX + (ringOffset + r * Math.sin(angle)) * zoom).toFixed(2)} ${(originY + (ringOffset - r * Math.cos(angle)) * zoom).toFixed(2)}`;

    const outlineAt = (angle: number) => {
        const a = Math.atan2(Math.sin(angle), Math.cos(angle));
        const k = Math.max(smoothstep(0, Math.PI / 2, a), smoothstep(-Math.PI / 2, -Math.PI, a));
        return {
            outer: outlineBefore + (outlineAfter - outlineBefore) * k,
            inner: outlineAfter + (outlineBefore - outlineAfter) * k,
        };
    };

    const ring = (outer: number, width: number, alpha = 1, middle?: number, halfAngle = Math.PI) => {
        const inner = outer - width;
        const whole = middle === undefined;
        const from = whole ? 0 : middle - halfAngle;
        const steps = Math.max(16, Math.ceil((outer + 1) * zoom * halfAngle));
        const edge = (radiusAt: (angle: number) => number, grow: number) => {
            const points: string[] = [];
            for (let i = 0; i <= steps; i++) {
                const angle = from + (i / steps) * 2 * halfAngle;
                const r = Math.max(0, radiusAt(angle));
                const end = whole || r === 0 ? 0 : (grow * outlineAt(angle).outer * (i === 0 ? -1 : i === steps ? 1 : 0)) / r;
                points.push(point(r, angle + end));
            }
            return points;
        };
        const add = (list: Primitive[], outerEdge: string[], innerEdge: string[]) =>
            list.push({
                kind: 'path',
                alpha,
                d: whole
                    ? `M${outerEdge.join('L')}ZM${innerEdge.join('L')}Z`
                    : `M${outerEdge.join('L')}L${innerEdge.reverse().join('L')}Z`,
            });
        add(fills, edge(() => outer, 0), edge(() => inner, 0));
        if (outlined) add(outlines, edge(a => outer + outlineAt(a).outer, 1), edge(a => inner - outlineAt(a).inner, 1));
    };

    const circle = (innerRadius: number, alpha = 1) => {
        if (thickness > 0) ring(innerRadius + thickness, Math.max(1, thickness - 1), alpha);
    };

    const quadrants = (outer: number, degrees: number, alpha = 1) => {
        const half = (degrees * Math.PI) / 360;
        if (half <= 0) return;
        for (let k = 0; k < 4; k++) ring(outer, thickness, alpha, Math.PI / 4 + (k * Math.PI) / 2, half);
    };

    const cross = (distance: number, len: number, alpha = 1) => {
        if (len <= 0 || thickness <= 0) return;
        const near = Math.max(0, distance);
        const far = near + (even ? 0 : -1);
        rect(-near - len, -before, -near, after, alpha);
        rect(far, -before, far + len, after, alpha);
        if (!config.tStyleEnabled) rect(-before, -near - len, after, -near, alpha);
        rect(-before, far, after, far + len, alpha);
    };

    const inaccuracy = Math.min(1, spread.penalty + spread.movement) + spread.weaponSpread;
    const settled = spread.penalty + spread.weaponSpread;
    const spreadPx = Math.round(PX_PER_RADIAN_1080 * inaccuracy);
    const limit = px(config.dynamicSpreadLimit) + SPREAD_LIMIT_BASE;
    const spreadGap = Math.trunc(
        Math.max(Math.min(limitSpread(spreadPx, limit), limit), config.centerDotEnabled ? thickness : 0)
    );
    const fade = 1 - 0.8 * clamp((inaccuracy - settled) / (0.25 - settled), 0, 1);

    switch (config.style) {
        case 0:
            cross(spreadGap, length, fade);
            break;
        case 1:
            circle(spreadGap, fade);
            break;
        case 2: {
            const units = (PX_PER_RADIAN_1080 * 480 * inaccuracy) / PREVIEW_SCREEN_HEIGHT;
            const splitDistance = px(config.splitDistance);
            const toPx = (v: number) => Math.round((v * PREVIEW_SCREEN_HEIGHT) / 480);
            const moved = toPx(units);
            const outerGap = gap + (moved > 0 ? moved : spread.stanceGap);
            if (units > splitDistance) {
                const ratio = clamp(config.splitSizeRatio, 0, 1);
                const innerLength = Math.ceil(length * (1 - ratio));
                const innerGap = Math.max(0, gap + toPx(splitDistance));
                cross(outerGap + innerLength, Math.floor(length * ratio), config.outerSplitAlpha);
                cross(innerGap, innerLength, config.innerSplitAlpha);
            } else {
                cross(outerGap, length);
            }
            break;
        }
        case 3:
            circle(Math.max(1, gap));
            break;
        case 5:
            cross(Math.round(Math.max(0, gap) + (spread.kick * PREVIEW_SCREEN_HEIGHT) / 1200), length);
            break;
        case 6:
            break;
        case 7: {
            const settledPx = Math.round(PX_PER_RADIAN_1080 * settled);
            if (spreadPx > 0) {
                if (spreadPx < 100 && spreadPx <= settledPx + 10) {
                    const width = Math.max(1, thickness - 1);
                    ring(spreadGap + width, width, fade);
                } else {
                    const moving = clamp((inaccuracy - settled) / (0.2 - spread.penalty), 0, 1);
                    quadrants(spreadGap + thickness, 45 - 40 * moving, fade);
                }
            }
            cross(gap, length);
            break;
        }
        case 8: {
            if (thickness <= 0) break;
            const side = Math.max(0, gap);
            const start = -side - thickness - (config.centerDotEnabled && !even ? 1 : 0);
            rect(start, start, side, start + thickness);
            rect(start, side, side, side + thickness);
            rect(start, start, start + thickness, side + thickness);
            rect(side, start, side + thickness, side + thickness);
            break;
        }
        case 9:
            quadrants(Math.max(1, gap) + thickness, clamp(config.splitSizeRatio, 0, 1) * 90);
            break;
        default:
            cross(gap, length);
    }

    if (thickness > 0 && (config.style === 6 || config.centerDotEnabled)) rect(-before, -before, after, after);

    return { outlines, fills };
}

export function crosshairReach(config: CrosshairConfig, spread: Spread = NO_SPREAD): number {
    let reach = 0;
    const { outlines, fills } = getCrosshairGeometry(config, 0, 0, 1, spread);
    for (const p of [...outlines, ...fills]) {
        const values = p.kind === 'rect' ? [p.x, p.y, p.x + p.w, p.y + p.h] : (p.d.match(/-?[\d.]+/g) ?? []).map(Number);
        for (const v of values) reach = Math.max(reach, Math.abs(v));
    }
    return reach;
}
