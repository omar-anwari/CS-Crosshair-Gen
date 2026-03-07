'use client';
import React from 'react';
import { BACKGROUNDS } from './CrosshairCanvas';

interface BackgroundSelectorProps {
    onSelect: (background: string) => void;
    currentBackground: string;
}

const BackgroundSelector: React.FC<BackgroundSelectorProps> = ({ onSelect, currentBackground }) => {
    return (
        <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap'
        }}>
            {BACKGROUNDS.map((bg) => (
                <button
                    key={bg.name}
                    onClick={() => onSelect(bg.path)}
                    style={{
                        width: '80px',
                        borderRadius: '8px',
                        border: currentBackground === bg.path
                            ? '2px solid #8b5cf6'
                            : '1px solid rgba(139, 92, 246, 0.2)',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        padding: 0,
                        background: '#1e1e2e',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'border-color 0.2s'
                    }}
                >
                    <div style={{
                        width: '100%',
                        height: '56px',
                        backgroundImage: `url(${bg.path})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        flexShrink: 0
                    }} />
                    <div style={{
                        padding: '4px 0',
                        color: currentBackground === bg.path ? '#a78bfa' : '#a1a1aa',
                        fontSize: '11px',
                        textAlign: 'center',
                        fontWeight: '500'
                    }}>
                        {bg.name}
                    </div>
                </button>
            ))}
        </div>
    );
};

export default BackgroundSelector;
