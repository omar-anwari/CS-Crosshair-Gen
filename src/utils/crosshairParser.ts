import {
    crosshairToConVars,
    decodeCrosshairShareCode,
    encodeCrosshair,
    type Crosshair,
    type CrosshairLegacyV1,
    type CrosshairLegacyV3,
    type CrosshairLegacyV4,
} from 'csgo-sharecode';
import type { CrosshairConfig } from '../types/crosshair';

export const PREVIEW_SCREEN_HEIGHT = 1080;

export const OUTLINE_MODES = { NONE: 0, FULL: 1, HALF: 2 } as const;

const STYLE_NAMES: Record<number, string> = {
    0: 'Dynamic Cross',
    1: 'Dynamic Circle',
    2: 'Dynamic Cross (Classic)',
    3: 'Static Circle',
    4: 'Static Cross',
    5: 'Dynamic Cross (Legacy/Shot Feedback)',
    6: 'Dot Only',
    7: 'Dynamic Quadrant',
    8: 'Static Square',
    9: 'Static Quadrant',
};

export const STYLE_MENU_ORDER = [4, 3, 8, 6, 9, 0, 1, 2, 5, 7];

export function styleLabel(style: number): string {
    return STYLE_NAMES[style] ?? `Style ${style}`;
}

export interface StyleControls {
    centerDot: boolean;
    gap: false | { min: number; max: number };
    length: boolean;
    tStyle: boolean;
    dynamicSpreadLimit: boolean;
    classicSplit: boolean;
    quadrantSize: boolean;
}

const GAP = { min: 0, max: 128 };
const CLASSIC_GAP = { min: -10, max: 128 };
const NONE: StyleControls = {
    centerDot: false, gap: false, length: false, tStyle: false,
    dynamicSpreadLimit: false, classicSplit: false, quadrantSize: false,
};

const STYLE_CONTROLS: Record<number, StyleControls> = {
    0: { ...NONE, centerDot: true, gap: GAP, length: true, tStyle: true, dynamicSpreadLimit: true },
    1: { ...NONE, centerDot: true, dynamicSpreadLimit: true },
    2: { ...NONE, centerDot: true, gap: CLASSIC_GAP, length: true, tStyle: true, classicSplit: true },
    3: { ...NONE, centerDot: true, gap: GAP },
    4: { ...NONE, centerDot: true, gap: GAP, length: true, tStyle: true },
    5: { ...NONE, centerDot: true, gap: GAP, length: true, tStyle: true },
    6: NONE,
    7: { ...NONE, centerDot: true, gap: GAP, length: true, tStyle: true, dynamicSpreadLimit: true },
    8: { ...NONE, centerDot: true, gap: GAP },
    9: { ...NONE, centerDot: true, gap: GAP, quadrantSize: true },
};

export function styleControls(style: number): StyleControls {
    return STYLE_CONTROLS[style] ?? STYLE_CONTROLS[4];
}

export const isDynamicStyle = (style: number) => [0, 1, 2, 5, 7].includes(style);

export const DEFAULT_CROSSHAIR: CrosshairConfig = {
    format: 'cs2-v1',
    style: 4,
    followRecoil: false,
    centerDotEnabled: false,
    tStyleEnabled: false,
    outlineMode: OUTLINE_MODES.FULL,
    red: 0,
    green: 255,
    blue: 0,
    alpha: 200,
    outlineRed: 0,
    outlineGreen: 0,
    outlineBlue: 0,
    outlineAlpha: 255,
    gap: 3,
    length: 6,
    thickness: 1,
    dynamicSpreadLimit: 181,
    splitDistance: 3,
    innerSplitAlpha: 1,
    outerSplitAlpha: 0.35,
    splitSizeRatio: 0,
    screenHeight: PREVIEW_SCREEN_HEIGHT,
    scopeDotScale: 1,
    scopeDotUseCrosshairColor: false,
};

const LEGACY_PRESET_COLORS: [number, number, number][] = [
    [255, 0, 0],
    [0, 255, 0],
    [255, 255, 0],
    [0, 0, 255],
    [0, 255, 255],
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const roundHalfEven = (value: number) => {
    const floor = Math.floor(value);
    if (Math.abs(value - floor - 0.5) > 1e-6) return Math.round(value);
    return floor % 2 === 0 ? floor : floor + 1;
};

const legacyUnitsToPixels = (units: number) => roundHalfEven((units * PREVIEW_SCREEN_HEIGHT) / 480);

const LEGACY_V1_STYLE_MAP: Record<number, number> = {
    0: 0,
    1: 4,
    2: 2,
    3: 0,
    4: 4,
    5: 5,
};

function fromLegacyV1(c: CrosshairLegacyV1): CrosshairConfig {
    const [red, green, blue] =
        c.color === 5 ? [c.red, c.green, c.blue] : LEGACY_PRESET_COLORS[c.color] ?? [0, 255, 0];
    const thickness = clamp(legacyUnitsToPixels(c.thickness), 1, 32);

    return {
        ...DEFAULT_CROSSHAIR,
        style: LEGACY_V1_STYLE_MAP[c.style] ?? 4,
        followRecoil: c.followRecoil,
        centerDotEnabled: c.centerDotEnabled,
        tStyleEnabled: c.tStyleEnabled,
        outlineMode: c.outlineEnabled ? OUTLINE_MODES.FULL : OUTLINE_MODES.NONE,
        red,
        green,
        blue,
        alpha: c.alphaEnabled ? c.alpha : 255,
        gap: Math.max(0, Math.trunc(c.gap + 4)) + Math.ceil(thickness / 2),
        length: clamp(legacyUnitsToPixels(c.length), 0, 255),
        thickness,
        splitDistance: c.splitDistance,
        innerSplitAlpha: clamp(c.innerSplitAlpha, 0, 1),
        outerSplitAlpha: clamp(c.outerSplitAlpha, 0.3, 1),
        splitSizeRatio: clamp(c.splitSizeRatio, 0, 1),
        screenHeight: PREVIEW_SCREEN_HEIGHT,
    };
}

function fromPixelLegacy(c: CrosshairLegacyV3 | CrosshairLegacyV4): CrosshairConfig {
    return {
        ...DEFAULT_CROSSHAIR,
        style: c.style,
        followRecoil: c.followRecoil,
        centerDotEnabled: c.centerDotEnabled,
        tStyleEnabled: c.tStyleEnabled,
        outlineMode: c.format === 'legacy-v4' ? c.outlineMode : Number(c.outlineEnabled),
        red: c.red,
        green: c.green,
        blue: c.blue,
        alpha: c.alpha,
        outlineAlpha: c.alpha,
        gap: c.gap,
        length: c.length,
        thickness: c.thickness,
        dynamicSpreadLimit: c.dynamicSpreadLimit,
        splitDistance: c.splitDistance,
        innerSplitAlpha: c.innerSplitAlpha,
        outerSplitAlpha: c.outerSplitAlpha,
        splitSizeRatio: c.splitSizeRatio,
        screenHeight: c.screenHeight || PREVIEW_SCREEN_HEIGHT,
    };
}

function toCs2Crosshair(crosshair: Crosshair): CrosshairConfig {
    switch (crosshair.format) {
        case 'cs2-v1':
            return crosshair;
        case 'legacy-v1':
            return fromLegacyV1(crosshair);
        case 'legacy-v3':
        case 'legacy-v4':
            return fromPixelLegacy(crosshair);
    }
}

export function parseShareCode(code: string): CrosshairConfig {
    return toCs2Crosshair(decodeCrosshairShareCode(code.trim()));
}

export function tryParseShareCode(code: string): CrosshairConfig | null {
    try {
        return parseShareCode(code);
    } catch {
        return null;
    }
}

export function toShareCode(config: CrosshairConfig): string {
    return encodeCrosshair(config);
}

export function toConsoleCommands(config: CrosshairConfig): string[] {
    return crosshairToConVars(config)
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);
}

export function toHexColor(r: number, g: number, b: number): string {
    return `#${[r, g, b].map(n => n.toString(16).padStart(2, '0')).join('')}`;
}

export function fromHexColor(hex: string): { red: number; green: number; blue: number } {
    const h = hex.replace('#', '');
    return {
        red: parseInt(h.slice(0, 2), 16),
        green: parseInt(h.slice(2, 4), 16),
        blue: parseInt(h.slice(4, 6), 16),
    };
}

export const crosshairColor = (c: CrosshairConfig) => toHexColor(c.red, c.green, c.blue);
export const outlineColor = (c: CrosshairConfig) => toHexColor(c.outlineRed, c.outlineGreen, c.outlineBlue);
