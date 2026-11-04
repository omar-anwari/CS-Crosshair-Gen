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
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '6px',
                            background: crosshairColor(config),
                            border: '2px solid rgba(139, 92, 246, 0.3)',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'all 0.15s',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#8b5cf6';
                            e.currentTarget.style.transform = 'scale(1.1)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                            e.currentTarget.style.transform = 'scale(1)';
                        }}
                    >
                        <div style={{ width: '2px', height: '14px', background: 'rgba(0,0,0,0.4)', position: 'absolute' }} />
                        <div style={{ width: '14px', height: '2px', background: 'rgba(0,0,0,0.4)', position: 'absolute' }} />
                    </button>
                ))}
            </div>
            <button
                onClick={onClear}
                style={{
                    padding: '6px 12px',
                    background: 'transparent',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '6px',
                    color: '#ef4444',
                    fontSize: '12px',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#ef4444'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)'; }}
            >
                Clear History
            </button>
        </div>
    );
};

export default CrosshairHistory;
