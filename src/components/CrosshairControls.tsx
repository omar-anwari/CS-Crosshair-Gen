'use client';
import React, { useState, useRef, useEffect } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import {
    DEFAULT_CROSSHAIR,
    OUTLINE_MODES,
    PREVIEW_SCREEN_HEIGHT,
    STYLE_MENU_ORDER,
    crosshairColor,
    fromHexColor,
    isDynamicStyle,
    outlineColor,
    styleControls,
    styleLabel,
} from '../utils/crosshairParser';
import CrosshairSvg from './CrosshairSvg';
import { maxSpreadPx, useDynamicPreview } from '../utils/dynamicSpread';

interface CrosshairControlsProps {
    config: CrosshairConfig;
    onConfigChange: (config: CrosshairConfig) => void;
}

const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#a1a1aa',
};

const valueStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: '600',
    color: '#8b5cf6',
};

const segmentButtonStyle = (active: boolean): React.CSSProperties => ({
    padding: '12px 8px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'all 0.2s',
    cursor: 'pointer',
    background: active ? '#8b5cf6' : '#1e1e2e',
    color: active ? '#ffffff' : '#a1a1aa',
    border: 'none',
});

const Slider: React.FC<{
    label: string;
    value: number;
    display?: string;
    min: number;
    max: number;
    step?: number;
    onChange: (value: number) => void;
}> = ({ label, value, display, min, max, step = 1, onChange }) => (
    <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={labelStyle}>{label}</label>
            <span style={valueStyle}>{display ?? value}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            style={{ width: '100%' }}
        />
    </div>
);

const Toggle: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void }> = ({
    label,
    checked,
    onChange,
}) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
        <label style={{ fontSize: '14px', fontWeight: '500', color: '#e4e4e7' }}>{label}</label>
        <button
            onClick={() => onChange(!checked)}
            aria-pressed={checked}
            style={{
                width: '48px',
                height: '26px',
                borderRadius: '13px',
                background: checked ? '#8b5cf6' : '#27272a',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 0.3s',
            }}
        >
            <div style={{
                position: 'absolute',
                top: '3px',
                left: checked ? '25px' : '3px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#ffffff',
                transition: 'left 0.3s',
            }} />
        </button>
    </div>
);

const COLORS = [
    { hex: '#00ff00', name: 'Green' },
    { hex: '#ffff00', name: 'Yellow' },
    { hex: '#00ffff', name: 'Cyan' },
    { hex: '#ff00ff', name: 'Magenta' },
    { hex: '#ffffff', name: 'White' },
    { hex: '#ff0000', name: 'Red' },
    { hex: '#0000ff', name: 'Blue' },
    { hex: '#ffa500', name: 'Orange' },
];

const OUTLINE_OPTIONS = [
    { value: OUTLINE_MODES.NONE, label: 'Off' },
    { value: OUTLINE_MODES.FULL, label: 'Full' },
    { value: OUTLINE_MODES.HALF, label: 'Half' },
];

const CrosshairControls: React.FC<CrosshairControlsProps> = ({ config, onConfigChange }) => {
    const [showColorPicker, setShowColorPicker] = useState(false);
    const colorPickerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!showColorPicker) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (colorPickerRef.current && !colorPickerRef.current.contains(e.target as Node)) {
                setShowColorPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showColorPicker]);

    const update = (changes: Partial<CrosshairConfig>) => onConfigChange({ ...config, ...changes });

    const color = crosshairColor(config);
    const pxUnit = `px @ ${config.screenHeight}p`;
    const controls = styleControls(config.style);
    // Moves with the main preview (same weapon and controls).
    const { weaponId, spread } = useDynamicPreview();
    const styleOptions = STYLE_MENU_ORDER.includes(config.style) ? STYLE_MENU_ORDER : [...STYLE_MENU_ORDER, config.style];
    const percent = (v: number) => `${Math.round(v * 100)}%`;

    const renderCrosshairPreview = () => {
        const containerHeight = 250;
        const containerWidth = 400;
        const res = PREVIEW_SCREEN_HEIGHT / (config.screenHeight || PREVIEW_SCREEN_HEIGHT);
        const widest = isDynamicStyle(config.style) ? maxSpreadPx(weaponId) : 0;
        const extent = (Math.max(config.gap, 0) + config.length + config.thickness) * res + widest + 2;
        const fit = (containerHeight / 2 - 10) / extent;
        const zoom = fit >= 1 ? Math.min(3, Math.floor(fit)) : Math.round(fit * 100) / 100;

        return (
            <div style={{ width: '100%', marginBottom: '20px' }}>
                <div style={{
                    width: '100%',
                    height: `${containerHeight}px`,
                    background: 'radial-gradient(ellipse at center, rgba(30, 30, 46, 0.8) 0%, rgba(10, 10, 15, 0.95) 100%)',
                    borderRadius: '12px',
                    position: 'relative',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(0, 0, 0, 0.2)',
                    overflow: 'hidden',
                }}>
                    <CrosshairSvg config={config} width={containerWidth} height={containerHeight} zoom={zoom} spread={spread} />

                    <div style={{
                        position: 'absolute',
                        bottom: '8px',
                        right: '8px',
                        padding: '3px 8px',
                        background: 'rgba(139, 92, 246, 0.2)',
                        borderRadius: '4px',
                        fontSize: '10px',
                        color: '#a78bfa',
                        fontFamily: 'monospace',
                        fontWeight: '600',
                        letterSpacing: '0.5px',
                    }}>
                        {styleLabel(config.style).toUpperCase()}{config.tStyleEnabled && controls.tStyle ? ' · T' : ''}
                        {` · ${zoom}×`}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Live Crosshair Preview */}
            <div>
                <label style={{ ...labelStyle, marginBottom: '12px', textAlign: 'center' }}>LIVE PREVIEW</label>
                {renderCrosshairPreview()}
            </div>

            {/* Color Selection */}
            <div>
                <label style={{ ...labelStyle, marginBottom: '12px' }}>COLOR</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' }}>
                    {COLORS.map((c) => (
                        <button
                            key={c.hex}
                            onClick={() => update(fromHexColor(c.hex))}
                            style={{
                                width: '100%',
                                height: '32px',
                                borderRadius: '6px',
                                background: c.hex,
                                border: color === c.hex ? '2px solid #8b5cf6' : '1px solid rgba(255,255,255,0.2)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            title={c.name}
                        />
                    ))}
                </div>

                <div style={{ position: 'relative' }} ref={colorPickerRef}>
                    <div
                        onClick={() => setShowColorPicker(!showColorPicker)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '8px',
                            background: '#1e1e2e',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            border: '1px solid rgba(139, 92, 246, 0.2)',
                        }}
                    >
                        <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '4px',
                            background: color,
                            border: '1px solid rgba(255,255,255,0.2)',
                        }} />
                        <span style={{ color: '#e4e4e7', fontSize: '14px' }}>
                            Custom Color: {color.toUpperCase()}
                        </span>
                    </div>

                    {showColorPicker && (
                        <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '8px', zIndex: 10 }}>
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => update(fromHexColor(e.target.value))}
                                style={{ width: '200px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                            />
                        </div>
                    )}
                </div>
            </div>

            <div>
                <label style={{ ...labelStyle, marginBottom: '12px' }}>STYLE</label>
                <select
                    value={config.style}
                    onChange={(e) => update({ style: parseInt(e.target.value) })}
                    style={{
                        width: '100%',
                        padding: '10px 12px',
                        background: '#1e1e2e',
                        border: '1px solid rgba(139, 92, 246, 0.2)',
                        borderRadius: '6px',
                        color: '#e4e4e7',
                        fontSize: '14px',
                        cursor: 'pointer',
                    }}
                >
                    {styleOptions.map((style) => (
                        <option key={style} value={style}>{styleLabel(style)}</option>
                    ))}
                </select>
                {controls.tStyle && (
                    <Toggle label="T-Style" checked={config.tStyleEnabled} onChange={(tStyleEnabled) => update({ tStyleEnabled })} />
                )}
            </div>

            <Slider
                label="THICKNESS"
                value={config.thickness}
                display={`${config.thickness} ${pxUnit}`}
                min={0}
                max={32}
                onChange={(thickness) => update({ thickness })}
            />
            {controls.length && (
                <Slider
                    label="LENGTH"
                    value={config.length}
                    display={`${config.length} ${pxUnit}`}
                    min={0}
                    max={255}
                    onChange={(length) => update({ length })}
                />
            )}
            {controls.gap && (
                <Slider
                    label="GAP"
                    value={config.gap}
                    display={`${config.gap} ${pxUnit}`}
                    min={controls.gap.min}
                    max={controls.gap.max}
                    onChange={(gap) => update({ gap })}
                />
            )}
            {controls.quadrantSize && (
                <Slider
                    label="QUADRANT SIZE"
                    value={config.splitSizeRatio}
                    display={percent(config.splitSizeRatio)}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(splitSizeRatio) => update({ splitSizeRatio })}
                />
            )}
            {controls.dynamicSpreadLimit && (
                <Slider
                    label="DYNAMIC SPREAD LIMIT"
                    value={config.dynamicSpreadLimit}
                    min={0}
                    max={255}
                    onChange={(dynamicSpreadLimit) => update({ dynamicSpreadLimit })}
                />
            )}
            {controls.classicSplit && (
                <>
                    <Slider
                        label="SPLIT DISTANCE"
                        value={config.splitDistance}
                        min={0}
                        max={127}
                        onChange={(splitDistance) => update({ splitDistance })}
                    />
                    <Slider
                        label="INNER SPLIT ALPHA"
                        value={config.innerSplitAlpha}
                        display={config.innerSplitAlpha.toFixed(2)}
                        min={0}
                        max={1}
                        step={0.01}
                        onChange={(innerSplitAlpha) => update({ innerSplitAlpha })}
                    />
                    <Slider
                        label="OUTER SPLIT ALPHA"
                        value={config.outerSplitAlpha}
                        display={config.outerSplitAlpha.toFixed(2)}
                        min={0.3}
                        max={1}
                        step={0.01}
                        onChange={(outerSplitAlpha) => update({ outerSplitAlpha })}
                    />
                    <Slider
                        label="SPLIT SIZE RATIO"
                        value={config.splitSizeRatio}
                        display={config.splitSizeRatio.toFixed(2)}
                        min={0}
                        max={1}
                        step={0.01}
                        onChange={(splitSizeRatio) => update({ splitSizeRatio })}
                    />
                </>
            )}
            <Slider
                label="OPACITY"
                value={config.alpha}
                display={`${Math.round((config.alpha / 255) * 100)}%`}
                min={0}
                max={255}
                step={5}
                onChange={(alpha) => update({ alpha })}
            />

            <div>
                <label style={{ ...labelStyle, marginBottom: '12px' }}>OUTLINE</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                    {OUTLINE_OPTIONS.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => update({ outlineMode: opt.value })}
                            style={segmentButtonStyle(config.outlineMode === opt.value)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {config.outlineMode !== OUTLINE_MODES.NONE && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <label style={labelStyle}>OUTLINE COLOR</label>
                            <input
                                type="color"
                                value={outlineColor(config)}
                                onChange={(e) => {
                                    const { red, green, blue } = fromHexColor(e.target.value);
                                    update({ outlineRed: red, outlineGreen: green, outlineBlue: blue });
                                }}
                                style={{ width: '48px', height: '28px', border: 'none', background: 'none', cursor: 'pointer' }}
                            />
                        </div>
                        <Slider
                            label="OUTLINE OPACITY"
                            value={config.outlineAlpha}
                            display={`${Math.round((config.outlineAlpha / 255) * 100)}%`}
                            min={0}
                            max={255}
                            step={5}
                            onChange={(outlineAlpha) => update({ outlineAlpha })}
                        />
                    </div>
                )}
            </div>

            <div>
                {controls.centerDot && (
                    <Toggle
                        label="Center Dot"
                        checked={config.centerDotEnabled}
                        onChange={(centerDotEnabled) => update({ centerDotEnabled })}
                    />
                )}
                <Toggle
                    label="Follow Recoil"
                    checked={config.followRecoil}
                    onChange={(followRecoil) => update({ followRecoil })}
                />
                <Toggle
                    label="Use Crosshair Color for Scope Dot"
                    checked={config.scopeDotUseCrosshairColor}
                    onChange={(scopeDotUseCrosshairColor) => update({ scopeDotUseCrosshairColor })}
                />
            </div>

            <Slider
                label="SCOPE DOT SCALE"
                value={config.scopeDotScale}
                display={config.scopeDotScale.toFixed(2)}
                min={0.1}
                max={2}
                step={0.01}
                onChange={(scopeDotScale) => update({ scopeDotScale })}
            />

            {/* Reset to defaults */}
            <button
                onClick={() => onConfigChange(DEFAULT_CROSSHAIR)}
                style={{
                    width: '100%',
                    padding: '8px',
                    background: 'transparent',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    borderRadius: '6px',
                    color: '#6b6b80',
                    fontSize: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.4)';
                    e.currentTarget.style.color = '#a1a1aa';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.2)';
                    e.currentTarget.style.color = '#6b6b80';
                }}
            >
                Reset to defaults
            </button>
        </div>
    );
};

export default CrosshairControls;
