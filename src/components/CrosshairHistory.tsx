'use client';
import React from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairColor, styleLabel } from '../utils/crosshairParser';

interface CrosshairHistoryProps {
    history: CrosshairConfig[];
    onSelect: (config: CrosshairConfig) => void;
    onClear: () => void;
}

const CrosshairHistory: React.FC<CrosshairHistoryProps> = ({ history, onSelect, onClear }) => {
    if (history.length === 0) {
        return (
            <p style={{ color: '#6b6b80', fontSize: '13px', textAlign: 'center', padding: '8px 0' }}>
                No history yet. Import a share code or select a pro crosshair.
            </p>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                {history.map((config, i) => (
                    <button
                        key={i}
                        onClick={() => onSelect(config)}
                        title={`${styleLabel(config.style)}${config.tStyleEnabled ? ' (T)' : ''} • length ${config.length}px • ${crosshairColor(config)}`}
                        className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border-2 border-[rgba(139,92,246,0.3)] transition-all duration-150 hover:scale-110 hover:border-[#8b5cf6]"
                        style={{ background: crosshairColor(config) }}
                    >
                        <div style={{ width: '2px', height: '14px', background: 'rgba(0,0,0,0.4)', position: 'absolute' }} />
                        <div style={{ width: '14px', height: '2px', background: 'rgba(0,0,0,0.4)', position: 'absolute' }} />
                    </button>
                ))}
            </div>
            <button
                onClick={onClear}
                className="cursor-pointer rounded-md border border-[rgba(239,68,68,0.3)] bg-transparent px-3 py-1.5 text-xs text-[#ef4444] transition-colors duration-200 hover:border-[#ef4444]"
            >
                Clear History
            </button>
        </div>
    );
};

export default CrosshairHistory;
