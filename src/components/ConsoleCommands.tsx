'use client';
import React, { useMemo } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { toConsoleCommands } from '../utils/crosshairParser';
import { useCopy } from '../utils/useCopy';

interface ConsoleCommandsProps {
    config: CrosshairConfig;
}

const ConsoleCommands: React.FC<ConsoleCommandsProps> = ({ config }) => {
    const { copied, copy } = useCopy();
    const commands = useMemo(() => toConsoleCommands(config), [config]);

    return (
        <>
            <div className="console">
                {commands.map((cmd) => (
                    <button key={cmd} type="button" className="console-command" onClick={() => copy(cmd)}>
                        <span>{cmd}</span>
                        <span className="console-hint">{copied === cmd ? 'Copied' : 'Copy'}</span>
                    </button>
                ))}
            </div>
            <button type="button" className="btn btn-wide" onClick={() => copy(commands.join('\n'), 'all')}>
                {copied === 'all' ? 'Copied all commands' : 'Copy all commands'}
            </button>
        </>
    );
};

export default ConsoleCommands;
