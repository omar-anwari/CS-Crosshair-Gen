'use client';
import React, { useState } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { proCrosshairs } from '../data/proCrosshairs';
import { toShareCode, tryParseShareCode } from '../utils/crosshairParser';
import { useCopy } from '../utils/useCopy';
import CrosshairSvg from './CrosshairSvg';

const decodedPros = proCrosshairs.flatMap(pro => {
    const config = tryParseShareCode(pro.code);
    return config ? [{ ...pro, config, cs2Code: toShareCode(config) }] : [];
});

interface ProCrosshairsProps {
    onSelectCrosshair: (config: CrosshairConfig) => void;
}

const ProCrosshairs: React.FC<ProCrosshairsProps> = ({ onSelectCrosshair }) => {
    const [selectedPlayer, setSelectedPlayer] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const { copied, copy } = useCopy();

    const term = searchTerm.trim().toLowerCase();
    const filteredCrosshairs = decodedPros.filter(pro =>
        [pro.name, pro.team, pro.role].some(text => text?.toLowerCase().includes(term))
    );

    return (
        <>
            <input
                type="text"
                className="field pro-search"
                aria-label="Search pro crosshairs"
                placeholder="Search players, teams, or roles"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="pros">
                {filteredCrosshairs.map((pro) => (
                    <div key={pro.name} className="pro" data-selected={selectedPlayer === pro.name || undefined}>
                        <button
                            type="button"
                            className="pro-pick"
                            aria-pressed={selectedPlayer === pro.name}
                            onClick={() => {
                                setSelectedPlayer(pro.name);
                                onSelectCrosshair(pro.config);
                            }}
                        >
                            <span className="pro-view">
                                <CrosshairSvg config={pro.config} width={120} height={76} zoom={2} />
                            </span>
                            <strong>{pro.name}</strong>
                            <span className="pro-team">{pro.team}</span>
                            <span>{pro.role}</span>
                        </button>
                        <button
                            type="button"
                            className="btn btn-small"
                            aria-label={`Copy ${pro.name}'s code`}
                            onClick={() => copy(pro.cs2Code, pro.name)}
                        >
                            {copied === pro.name ? 'Copied' : 'Copy code'}
                        </button>
                    </div>
                ))}
            </div>

            {filteredCrosshairs.length === 0 && (
                <p className="note">No players match &ldquo;{searchTerm}&rdquo;. Try a team name, or clear the search.</p>
            )}
        </>
    );
};

export default ProCrosshairs;
