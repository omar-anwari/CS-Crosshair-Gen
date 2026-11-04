import type { CrosshairConfig } from '../types/crosshair';
import { OUTLINE_MODES, PREVIEW_SCREEN_HEIGHT, isDynamicStyle } from './crosshairParser';

export type Primitive = { alpha: number } & (
    | { kind: 'rect'; x: number; y: number; w: number; h: number }
    | { kind: 'arc'; cx: number; cy: number; r: number; width: number; start: number; end: number }
);

export interface Spread {
    move: number;
    shot: number;
}

export const NO_SPREAD: Spread = { move: 0, shot: 0 };

export function groupByAlpha(prims: Primitive[]): [number, Primitive[]][] {
    const groups = new Map<number, Primitive[]>();
    for (const p of prims) groups.set(p.alpha, [...(groups.get(p.alpha) ?? []), p]);
    return Array.from(groups.entries());
}

export interface CrosshairGeometry {
    outlines: Primitive[];
    fills: Primitive[];
}

const FULL_CIRCLE = Math.PI * 2;

type Shape = 'cross' | 'dot' | 'circle' | 'square' | 'quadrant';

const shapeForStyle = (style: number): Shape => {
    switch (style) {
        case 1:
        case 3:
            return 'circle';
        case 6:
            return 'dot';
        case 8:
            return 'square';
        case 9:
            return 'quadrant';
        default:
            return 'cross';
    }
};

export function getCrosshairGeometry(
    config: CrosshairConfig,
    cx: number,
    cy: number,
    zoom = 1,
    spread: Spread = NO_SPREAD
): CrosshairGeometry {
    const res = PREVIEW_SCREEN_HEIGHT / (config.screenHeight || PREVIEW_SCREEN_HEIGHT);
    const px = (v: number) => Math.round(v * res) * zoom;
    const shape = shapeForStyle(config.style);
    const thickness = Math.max(zoom, px(config.thickness));
    const length = px(config.length);
    const gap = px(config.gap);
    const x0 = Math.round(cx) - Math.floor(thickness / 2);
    const y0 = Math.round(cy) - Math.floor(thickness / 2);
    const centreX = x0 + thickness / 2;
    const centreY = y0 + thickness / 2;
    const spreadPx = config.style === 5 ? spread.shot : spread.move + spread.shot;
    const dyn = isDynamicStyle(config.style)
        ? Math.round(Math.min(spreadPx, config.dynamicSpreadLimit)) * zoom
        : 0;
    const fromCentre = (d: number) => Math.max(zoom, d - Math.ceil(thickness / 2));
    const fills: Primitive[] = [];
    const rect = (x: number, y: number, w: number, h: number, alpha = 1) =>
        fills.push({ kind: 'rect', x, y, w, h, alpha });
    const arc = (r: number, start = 0, end = FULL_CIRCLE) =>
        fills.push({ kind: 'arc', cx: centreX, cy: centreY, r, width: thickness, start, end, alpha: 1 });
    const arms = (dist: number, len: number, alpha = 1) => {
        if (len <= 0) return;
        rect(x0 + thickness + dist, y0, len, thickness, alpha); // right
        rect(x0 - dist - len, y0, len, thickness, alpha); // left
        if (!config.tStyleEnabled) rect(x0, y0 - dist - len, thickness, len, alpha); // top
        rect(x0, y0 + thickness + dist, thickness, len, alpha); // bottom
    };

    if (shape === 'cross' && config.style === 2) {
        const splitDist = px(config.splitDistance);
        const outerLen = Math.round(length * Math.min(Math.max(config.splitSizeRatio, 0), 1));
        const innerLen = length - outerLen;
        const split = dyn > splitDist;
        arms(fromCentre(gap + Math.min(dyn, splitDist)), innerLen, split ? config.innerSplitAlpha : 1);
        arms(fromCentre(gap + dyn) + innerLen, outerLen, split ? config.outerSplitAlpha : 1);
    } else if (shape === 'cross' && isDynamicStyle(config.style)) {
        arms(fromCentre(gap + dyn), length);
    } else if (shape === 'cross') {
        arms(gap, length);
    } else if (shape === 'square') {
        const outer = 2 * gap + 3 * thickness;
        rect(x0 - gap - thickness, y0 - gap - thickness, outer, thickness); // top
        rect(x0 - gap - thickness, y0 + thickness + gap, outer, thickness); // bottom
        rect(x0 - gap - thickness, y0 - gap, thickness, 2 * gap + thickness); // left
        rect(x0 + thickness + gap, y0 - gap, thickness, 2 * gap + thickness); // right
    } else if (shape === 'circle' || shape === 'quadrant') {
        const innerRadius = config.style === 1 ? Math.max(dyn, thickness) : gap + thickness / 2;
        const r = Math.max(innerRadius, 0) + thickness / 2;
        if (shape === 'circle') {
            arc(r);
        } else {
            const halfWidth = (Math.min(Math.max(config.splitSizeRatio, 0), 1) * Math.PI) / 4;
            if (halfWidth > 0) {
                for (let k = 0; k < 4; k++) {
                    const mid = Math.PI / 4 + (k * Math.PI) / 2;
                    arc(r, mid - halfWidth, mid + halfWidth);
                }
            }
        }
    }

    if (shape === 'dot' || config.centerDotEnabled) {
        rect(x0, y0, thickness, thickness);
    }

    const o = zoom;
    const outlines: Primitive[] = [];
    if (config.outlineMode !== OUTLINE_MODES.NONE) {
        const [before, after] = config.outlineMode === OUTLINE_MODES.HALF ? [o, 0] : [o, o];
        for (const p of fills) {
            if (p.kind === 'rect') {
                outlines.push({ ...p, x: p.x - before, y: p.y - before, w: p.w + before + after, h: p.h + before + after });
            } else {
                outlines.push({ ...p, width: p.width + before + after });
            }
        }
    }

    return { outlines, fills };
}
