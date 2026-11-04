'use client';
import React, { useState } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { proCrosshairs } from '../data/proCrosshairs';
import { toShareCode, tryParseShareCode } from '../utils/crosshairParser';
import CrosshairSvg from './CrosshairSvg';

const decodedPros = proCrosshairs.flatMap(pro => {
    const config = tryParseShareCode(pro.code);
    return config ? [{ ...pro, config, cs2Code: toShareCode(config) }] : [];
});

type DecodedPro = (typeof decodedPros)[number];

interface ProCrosshairsProps {
    onSelectCrosshair: (config: CrosshairConfig) => void;
}

const ProCrosshairs: React.FC<ProCrosshairsProps> = ({ onSelectCrosshair }) => {
    const [selectedPlayer, setSelectedPlayer] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [copiedCode, setCopiedCode] = useState<string>('');

    const filteredCrosshairs = decodedPros.filter(pro =>
        pro.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pro.team?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pro.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (pro: DecodedPro) => {
        setSelectedPlayer(pro.name);
        onSelectCrosshair(pro.config);
    };

    const handleCopyCode = (code: string, playerName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(code).catch(() => {});
        setCopiedCode(playerName);
        setTimeout(() => setCopiedCode(''), 2000);
    };

    const renderCrosshairPreview = (config: CrosshairConfig) => {
        const containerSize = 50;

        return (
            <div style={{
                width: `${containerSize}px`,
                height: `${containerSize}px`,
                background: 'radial-gradient(circle, #2a2a3a 0%, #1a1a2a 100%)',
                borderRadius: '4px',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid #2a2a3a'
            }}>
                <CrosshairSvg config={config} width={containerSize} height={containerSize} />
            </div>
        );
    };

    return (
        <div>
            {/* Search Bar */}
            <input
                type="text"
                placeholder="Search players, teams, or roles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-4 w-full rounded border border-[#2a2a3a] bg-[#0a0a0f] px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6] focus:outline-none"
            />

            {/* Pro Crosshairs Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                gap: '12px',
                maxHeight: '300px',
                overflowY: 'auto',
                padding: '2px'
            }}>
                {filteredCrosshairs.map((pro) => (
                    <div
                        key={pro.name}
                        onClick={() => handleSelect(pro)}
                        className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-3 transition-all duration-200 ${
                            selectedPlayer === pro.name
                                ? 'border-[#8b5cf6] bg-[#1a1a2a]'
                                : 'border-[#2a2a3a] bg-[#0a0a0f] hover:-translate-y-0.5 hover:border-[#3a3a4a] hover:bg-[#1a1a2a]'
                        }`}
                    >
                        {/* Selected indicator */}
                        {selectedPlayer === pro.name && (
                            <div style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: '#8b5cf6',
                                boxShadow: '0 0 8px rgba(139, 92, 246, 0.5)'
                            }} />
                        )}
                        
                        {/* Crosshair Preview */}
                        {renderCrosshairPreview(pro.config)}
                        
                        {/* Player Info */}
                        <div style={{
                            textAlign: 'center',
                            width: '100%'
                        }}>
                            <div style={{
                                color: '#ffffff',
                                fontSize: '13px',
                                fontWeight: '600',
                                marginBottom: '2px'
                            }}>
                                {pro.name}
                            </div>
                            {pro.team && (
                                <div style={{
                                    color: '#8b5cf6',
                                    fontSize: '11px'
                                }}>
                                    {pro.team}
                                </div>
                            )}
                            {pro.role && (
                                <div style={{
                                    color: '#6b6b80',
                                    fontSize: '10px'
                                }}>
                                    {pro.role}
                                </div>
                            )}
                        </div>

                        {/* Copy Button */}
                        <button
                            onClick={(e) => handleCopyCode(pro.cs2Code, pro.name, e)}
                            className={`w-full cursor-pointer rounded border px-2 py-1 text-[10px] font-medium transition-all duration-200 ${
                                copiedCode === pro.name
                                    ? 'border-[rgba(34,197,94,0.2)] bg-[rgba(34,197,94,0.1)] text-[#22c55e]'
                                    : 'border-[rgba(139,92,246,0.2)] bg-[rgba(139,92,246,0.1)] text-[#8b5cf6] hover:bg-[rgba(139,92,246,0.2)]'
                            }`}
                        >
                            {copiedCode === pro.name ? '✓ Copied!' : 'Copy Code'}
                        </button>
                    </div>
                ))}
            </div>

            {filteredCrosshairs.length === 0 && (
                <div style={{
                    textAlign: 'center',
                    color: '#6b6b80',
                    fontSize: '14px',
                    padding: '20px'
                }}>
                    No players found matching "{searchTerm}"
                </div>
            )}
        </div>
    );
};

export default ProCrosshairs;