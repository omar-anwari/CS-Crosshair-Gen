'use client';
import React, { useMemo, useState } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { toConsoleCommands } from '../utils/crosshairParser';

interface ConsoleCommandsProps {
    config: CrosshairConfig;
}

const ConsoleCommands: React.FC<ConsoleCommandsProps> = ({ config }) => {
    const [copied, setCopied] = useState(false);

    const commands = useMemo(() => toConsoleCommands(config), [config]);

    const handleCopyAll = () => {
        const allCommands = commands.join('\n');
        navigator.clipboard.writeText(allCommands).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleCopyCommand = (command: string) => {
        navigator.clipboard.writeText(command).catch(() => {});
    };

    return (
        <div>
            <div style={{
                background: '#1e1e2e',
                borderRadius: '6px',
                padding: '12px',
                maxHeight: '300px',
                overflowY: 'auto',
                marginBottom: '12px',
                fontFamily: 'monospace',
                fontSize: '12px',
                lineHeight: '1.8'
            }}>
                {commands.map((cmd, index) => (
                    <div
                        key={index}
                        className="group mb-1.5 flex cursor-pointer items-center justify-between rounded px-2 py-1 text-[#e4e4e7] transition-all duration-200 bg-[rgba(139,92,246,0.05)] hover:bg-[rgba(139,92,246,0.15)]"
                        onClick={() => handleCopyCommand(cmd)}
                    >
                        <span>{cmd}</span>
                        <span className="ml-2 text-[10px] text-[#6b6b80] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                            copy
                        </span>
                    </div>
                ))}
            </div>
            <button
                onClick={handleCopyAll}
                style={{
                    width: '100%',
                    padding: '10px',
                    background: copied ? '#10b981' : '#8b5cf6',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                }}
            >
                {copied ? 'Copied All Commands!' : 'Copy All Commands'}
            </button>
        </div>
    );
};

export default ConsoleCommands;