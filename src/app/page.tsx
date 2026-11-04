'use client';
import React, { useState, useEffect } from 'react';
import CrosshairCanvas, { BACKGROUNDS } from '../components/CrosshairCanvas';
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

    const [background, setBackground] = useState(BACKGROUNDS[0].path);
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
        <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
            <header style={{
                background: 'linear-gradient(180deg, rgba(10, 10, 15, 0.95) 0%, rgba(10, 10, 15, 0.85) 100%)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(139, 92, 246, 0.1)',
                boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)'
            }}>
                <div className="mx-auto max-w-[1920px] px-4 sm:px-6">
                    <div className="flex flex-col gap-4 py-4 sm:min-h-20 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-0">
                        <div className="flex items-center gap-3 sm:flex-auto sm:gap-4">
                            <div
                                className="flex h-10 w-10 min-w-10 items-center justify-center rounded-[10px] sm:h-12 sm:w-12 sm:min-w-12 sm:rounded-xl"
                                style={{
                                    background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
                                    boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)'
                                }}
                            >
                                <svg className="h-[22px] w-[22px] sm:h-7 sm:w-7" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="2" fill="white"/>
                                    <rect x="11" y="3" width="2" height="5" fill="white"/>
                                    <rect x="11" y="16" width="2" height="5" fill="white"/>
                                    <rect x="3" y="11" width="5" height="2" fill="white"/>
                                    <rect x="16" y="11" width="5" height="2" fill="white"/>
                                </svg>
                            </div>

                            <div className="flex-auto">
                                <h1 className="m-0 text-lg leading-[1.2] font-bold tracking-[-0.02em] text-white sm:text-2xl">
                                    <span className="sm:hidden">CS2 Crosshair</span>
                                    <span className="hidden sm:inline">CS2 Crosshair Generator</span>
                                </h1>
                                <p className="m-0 mt-1 hidden text-[13px] tracking-[0.02em] text-[#71717a] sm:block">
                                    Create and customize your perfect crosshair
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                            <button
                                onClick={handleRandomize}
                                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[rgba(139,92,246,0.3)] bg-[#1e1e2e] px-4 py-2.5 text-[13px] font-semibold text-[#a78bfa] transition-all duration-200 hover:border-[#8b5cf6] hover:text-[#c4b5fd] sm:flex-none sm:px-[18px] sm:text-sm"
                            >
                                Randomize
                            </button>

                            <a
                                href="https://github.com/omar-anwari/CS-Crosshair-Gen"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold text-white no-underline shadow-[0_4px_15px_rgba(139,92,246,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:text-white hover:no-underline hover:shadow-[0_6px_20px_rgba(139,92,246,0.4)] sm:flex-none sm:px-[18px] sm:text-sm"
                                style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)' }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                                </svg>
                                <span>Star on GitHub</span>
                            </a>
                        </div>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-[1920px] px-4 py-6 sm:px-6 sm:pt-8 sm:pb-6">
                <div className="mb-6 grid gap-6 lg:grid-cols-[1fr_420px] lg:grid-rows-[auto_1fr]">
                    <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
                        <Section>
                            <CrosshairCanvas
                                crosshairConfig={crosshairConfig}
                                background={background}
                            />
                        </Section>

                        <Section title="Background">
                            <BackgroundSelector
                                onSelect={setBackground}
                                currentBackground={background}
                            />
                        </Section>
                    </div>

                    <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                        <Section title="Customize">
                            <CrosshairControls
                                config={crosshairConfig}
                                onConfigChange={setCrosshairConfig}
                            />
                        </Section>

                        <Section title="Import Code">
                            <CodeParser onConfigParsed={handleCodeParsed} />
                        </Section>

                        <Section title="Share Code">
                            <ShareCode config={crosshairConfig} />
                        </Section>

                        <Section title="History">
                            <CrosshairHistory
                                history={history}
                                onSelect={setCrosshairConfig}
                                onClear={() => {
                                    setHistory([]);
                                    localStorage.removeItem(HISTORY_KEY);
                                }}
                            />
                        </Section>
                    </div>

                    <div className="grid min-w-0 gap-6 self-start lg:col-start-1 lg:row-start-2 lg:grid-cols-2">
                        <Section title="Console Commands">
                            <ConsoleCommands config={crosshairConfig} />
                        </Section>

                        <Section title="Pro Crosshairs">
                            <ProCrosshairs onSelectCrosshair={handleCodeParsed} />
                        </Section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Page;
