'use client';
import React, { useId } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import {
    OUTLINE_MODES,
    STYLE_MENU_ORDER,
    crosshairColor,
    fromHexColor,
    outlineColor,
    styleControls,
    styleLabel,
} from '../utils/crosshairParser';
import { Choice, ColorInput, Row, Slider, Toggle } from './Controls';

interface CrosshairControlsProps {
    config: CrosshairConfig;
    onConfigChange: (config: CrosshairConfig) => void;
}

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

const OUTLINE_OPTIONS: { value: number; label: string }[] = [
    { value: OUTLINE_MODES.NONE, label: 'Off' },
    { value: OUTLINE_MODES.FULL, label: 'Full' },
    { value: OUTLINE_MODES.HALF, label: 'Half' },
];

const percent = (v: number) => `${Math.round(v * 100)}%`;

const CrosshairControls: React.FC<CrosshairControlsProps> = ({ config, onConfigChange }) => {
    const styleId = useId();
    const colorId = useId();
    const update = (changes: Partial<CrosshairConfig>) => onConfigChange({ ...config, ...changes });

    const color = crosshairColor(config);
    const controls = styleControls(config.style);
    const styleOptions = STYLE_MENU_ORDER.includes(config.style) ? STYLE_MENU_ORDER : [...STYLE_MENU_ORDER, config.style];

    return (
        <div className="settings">
            <div>
                <h3>Shape</h3>
                <p className="note">Sizes are in pixels at {config.screenHeight}p.</p>
                <Row label="Style" htmlFor={styleId}>
                    <select
                        id={styleId}
                        className="select"
                        value={config.style}
                        onChange={(e) => update({ style: parseInt(e.target.value) })}
                    >
                        {styleOptions.map((style) => (
                            <option key={style} value={style}>{styleLabel(style)}</option>
                        ))}
                    </select>
                </Row>
                {controls.tStyle && (
                    <Toggle label="T-Style" checked={config.tStyleEnabled} onChange={(tStyleEnabled) => update({ tStyleEnabled })} />
                )}
                {controls.centerDot && (
                    <Toggle label="Center dot" checked={config.centerDotEnabled} onChange={(centerDotEnabled) => update({ centerDotEnabled })} />
                )}
                <Slider label="Thickness" value={config.thickness} min={0} max={32} onChange={(thickness) => update({ thickness })} />
                {controls.length && (
                    <Slider label="Length" value={config.length} min={0} max={255} onChange={(length) => update({ length })} />
                )}
                {controls.gap && (
                    <Slider label="Gap" value={config.gap} min={controls.gap.min} max={controls.gap.max} onChange={(gap) => update({ gap })} />
                )}
                {config.style === 0 && (
                    <p className="note">CS2 shows Gap for this style but doesn&apos;t use it. The weapon&apos;s spread sets the gap.</p>
                )}
                {controls.quadrantSize && (
                    <Slider
                        label="Quadrant size"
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
                        label="Dynamic spread limit"
                        value={config.dynamicSpreadLimit}
                        min={0}
                        max={255}
                        onChange={(dynamicSpreadLimit) => update({ dynamicSpreadLimit })}
                    />
                )}
                {controls.classicSplit && (
                    <>
                        <Slider
                            label="Split distance"
                            value={config.splitDistance}
                            min={0}
                            max={127}
                            onChange={(splitDistance) => update({ splitDistance })}
                        />
                        <Slider
                            label="Inner split alpha"
                            value={config.innerSplitAlpha}
                            min={0}
                            max={1}
                            step={0.01}
                            onChange={(innerSplitAlpha) => update({ innerSplitAlpha })}
                        />
                        <Slider
                            label="Outer split alpha"
                            value={config.outerSplitAlpha}
                            min={0.3}
                            max={1}
                            step={0.01}
                            onChange={(outerSplitAlpha) => update({ outerSplitAlpha })}
                        />
                        <Slider
                            label="Split size ratio"
                            value={config.splitSizeRatio}
                            min={0}
                            max={1}
                            step={0.01}
                            onChange={(splitSizeRatio) => update({ splitSizeRatio })}
                        />
                    </>
                )}
                <Toggle label="Follow recoil" checked={config.followRecoil} onChange={(followRecoil) => update({ followRecoil })} />
            </div>

            <div>
                <h3>Color</h3>
                <Row label="Preset" id={colorId}>
                    <div className="swatches" role="group" aria-labelledby={colorId}>
                        {COLORS.map((c) => (
                            <button
                                key={c.hex}
                                type="button"
                                aria-pressed={color === c.hex}
                                aria-label={c.name}
                                title={c.name}
                                onClick={() => update(fromHexColor(c.hex))}
                                style={{ background: c.hex }}
                            />
                        ))}
                    </div>
                </Row>
                <ColorInput label="Custom color" value={color} onChange={(hex) => update(fromHexColor(hex))} />
                <Slider
                    label="Opacity"
                    value={config.alpha}
                    display={percent(config.alpha / 255)}
                    min={0}
                    max={255}
                    step={5}
                    onChange={(alpha) => update({ alpha })}
                />
                <Choice
                    label="Outline"
                    value={config.outlineMode as number}
                    options={OUTLINE_OPTIONS}
                    onChange={(outlineMode) => update({ outlineMode: outlineMode as CrosshairConfig['outlineMode'] })}
                />
                {config.outlineMode !== OUTLINE_MODES.NONE && (
                    <>
                        <ColorInput
                            label="Outline color"
                            value={outlineColor(config)}
                            onChange={(hex) => {
                                const { red, green, blue } = fromHexColor(hex);
                                update({ outlineRed: red, outlineGreen: green, outlineBlue: blue });
                            }}
                        />
                        <Slider
                            label="Outline opacity"
                            value={config.outlineAlpha}
                            display={percent(config.outlineAlpha / 255)}
                            min={0}
                            max={255}
                            step={5}
                            onChange={(outlineAlpha) => update({ outlineAlpha })}
                        />
                    </>
                )}

                <h3>Scope dot</h3>
                <Toggle
                    label="Use crosshair color"
                    checked={config.scopeDotUseCrosshairColor}
                    onChange={(scopeDotUseCrosshairColor) => update({ scopeDotUseCrosshairColor })}
                />
                <Slider
                    label="Scale"
                    value={config.scopeDotScale}
                    min={0.1}
                    max={2}
                    step={0.01}
                    onChange={(scopeDotScale) => update({ scopeDotScale })}
                />
            </div>
        </div>
    );
};

export default CrosshairControls;
