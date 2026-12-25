'use client';
import React, { useState, useEffect } from 'react';
import CrosshairCanvas from '../components/CrosshairCanvas';
import CrosshairCloseUp from '../components/CrosshairCloseUp';
import CrosshairControls from '../components/CrosshairControls';
import CodeParser from '../components/CodeParser';
import BackgroundSelector from '../components/BackgroundSelector';
import ShareCode from '../components/ShareCode';
import ConsoleCommands from '../components/ConsoleCommands';
import ProCrosshairs from '../components/ProCrosshairs';
import { CrosshairConfig } from '../types/crosshair';
import CrosshairHistory from '../components/CrosshairHistory';
import Section from '../components/Section';
import {
    DEFAULT_CROSSHAIR,
    OUTLINE_MODES,
    fromHexColor,
    toShareCode,
    tryParseShareCode,
} from '../utils/crosshairParser';

const HISTORY_KEY = 'crosshair-history-v2';

const Page = () => {
    const [crosshairConfig, setCrosshairConfig] = useState<CrosshairConfig>(DEFAULT_CROSSHAIR);

    const [background, setBackground] = useState('/images/mirage.webp');
    const [history, setHistory] = useState<CrosshairConfig[]>([]);

    useEffect(() => {
        try {
            const stored: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
            if (Array.isArray(stored)) {
                setHistory(stored.flatMap(code => {
                    const config = typeof code === 'string' ? tryParseShareCode(code) : null;
                    return config ? [config] : [];
                }));
            }
        } catch {}
        const code = new URLSearchParams(window.location.search).get('c');
        const fromUrl = code ? tryParseShareCode(code) : null;
        if (fromUrl) setCrosshairConfig(fromUrl);
    }, []);

    useEffect(() => {
        const url = new URL(window.location.href);
        url.searchParams.set('c', toShareCode(crosshairConfig));
        window.history.replaceState(null, '', url.toString());
    }, [crosshairConfig]);

    const saveToHistory = (config: CrosshairConfig) => {
        setHistory(prev => {
            const code = toShareCode(config);
            const next = [config, ...prev.filter(h => toShareCode(h) !== code)].slice(0, 8);
            localStorage.setItem(HISTORY_KEY, JSON.stringify(next.map(toShareCode)));
            return next;
        });
    };

    const handleCodeParsed = (parsedConfig: CrosshairConfig) => {
        saveToHistory(parsedConfig);
        setCrosshairConfig(parsedConfig);
    };

    const handleRandomize = () => {
        const colors = ['#00ff00', '#ffff00', '#00ffff', '#ff00ff', '#ffffff', '#ff0000'];
        const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
        setCrosshairConfig({
            ...DEFAULT_CROSSHAIR,
            ...fromHexColor(colors[randInt(0, colors.length - 1)]),
            style: [4, 4, 2, 3, 8, 9][randInt(0, 5)],
            splitSizeRatio: Math.round(Math.random() * 60 + 20) / 100,
            tStyleEnabled: Math.random() > 0.8,
            length: randInt(2, 14),
            thickness: randInt(1, 4),
            gap: randInt(-2, 8),
            outlineMode: Math.random() > 0.5 ? OUTLINE_MODES.FULL : OUTLINE_MODES.NONE,
            centerDotEnabled: Math.random() > 0.5,
            alpha: randInt(200, 255)
        });
    };

    return (
        <div className="page">
            <header className="topbar">
                <div>
                    <h1>CS2 Crosshair Generator</h1>
                    <p>Create and customize your perfect crosshair</p>
                </div>
                <nav aria-label="Links">
                    <a className="btn" href="https://tools.omaranwari.com">More CS tools</a>
                    <a
                        className="btn"
                        href="https://github.com/omar-anwari/CS-Crosshair-Gen"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Star on GitHub
                    </a>
                </nav>
            </header>

            <main>
                <div className="previews">
                    <CrosshairCanvas crosshairConfig={crosshairConfig} background={background} />
                    <CrosshairCloseUp config={crosshairConfig} />
                </div>
                <BackgroundSelector onSelect={setBackground} currentBackground={background} />

                <div className="panels">
                    <Section
                        title="Crosshair"
                        className="panel-settings"
                        actions={
                            <div className="panel-actions">
                                <button type="button" className="btn" onClick={handleRandomize}>Randomize</button>
                                <button type="button" className="btn" onClick={() => setCrosshairConfig(DEFAULT_CROSSHAIR)}>Reset</button>
                            </div>
                        }
                    >
                        <CrosshairControls config={crosshairConfig} onConfigChange={setCrosshairConfig} />
                    </Section>

                    <div className="side">
                        <Section title="Share code">
                            <ShareCode config={crosshairConfig} />
                        </Section>

                        <Section title="Import a code">
                            <CodeParser onConfigParsed={handleCodeParsed} />
                        </Section>

                        <Section
                            title="History"
                            actions={history.length > 0 && (
                                <button
                                    type="button"
                                    className="btn btn-small"
                                    onClick={() => {
                                        setHistory([]);
                                        localStorage.removeItem(HISTORY_KEY);
                                    }}
                                >
                                    Clear
                                </button>
                            )}
                        >
                            <CrosshairHistory history={history} onSelect={setCrosshairConfig} />
                        </Section>

                        <Section title="Console commands">
                            <ConsoleCommands config={crosshairConfig} />
                        </Section>
                    </div>

                    <Section title="Pro crosshairs" className="panel-pros">
                        <ProCrosshairs onSelectCrosshair={handleCodeParsed} />
                    </Section>
                </div>
            </main>
        </div>
    );
};

export default Page;
