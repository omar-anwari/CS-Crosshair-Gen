'use client';
import React from 'react';
import { BACKGROUNDS } from './CrosshairCanvas';

interface BackgroundSelectorProps {
    onSelect: (background: string) => void;
    currentBackground: string;
}

const BackgroundSelector: React.FC<BackgroundSelectorProps> = ({ onSelect, currentBackground }) => (
    <div className="maps" role="group" aria-label="Preview background">
        {BACKGROUNDS.map((bg) => (
            <button
                key={bg.path}
                type="button"
                className="map"
                aria-pressed={currentBackground === bg.path}
                onClick={() => onSelect(bg.path)}
            >
                <span className="map-photo" style={{ backgroundImage: `url(${bg.path})` }} />
                <span className="map-name">{bg.name}</span>
            </button>
        ))}
    </div>
);

export default BackgroundSelector;
