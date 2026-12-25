'use client';
import React from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairColor, styleLabel, toShareCode } from '../utils/crosshairParser';
import CrosshairSvg from './CrosshairSvg';

interface CrosshairHistoryProps {
    history: CrosshairConfig[];
    onSelect: (config: CrosshairConfig) => void;
}

const CrosshairHistory: React.FC<CrosshairHistoryProps> = ({ history, onSelect }) => {
    if (history.length === 0) {
        return <p className="note">Crosshairs you import or pick from the pros show up here.</p>;
    }

    return (
        <div className="history">
            {history.map((config) => {
                const label = `${styleLabel(config.style)}${config.tStyleEnabled ? ' (T)' : ''}, length ${config.length}px, ${crosshairColor(config)}`;
                return (
                    <button
                        key={toShareCode(config)}
                        type="button"
                        className="history-item"
                        onClick={() => onSelect(config)}
                        title={label}
                        aria-label={label}
                    >
                        <CrosshairSvg config={config} width={48} height={48} />
                    </button>
                );
            })}
        </div>
    );
};

export default CrosshairHistory;
