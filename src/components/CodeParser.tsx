'use client';
import React, { useState } from 'react';
import { parseShareCode } from '../utils/crosshairParser';
import { CrosshairConfig } from '../types/crosshair';

interface CodeParserProps {
    onConfigParsed: (config: CrosshairConfig) => void;
}

const CodeParser: React.FC<CodeParserProps> = ({ onConfigParsed }) => {
    const [shareCode, setShareCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleParse = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        const trimmedCode = shareCode.trim();
        if (!trimmedCode) {
            setError('Paste a share code first.');
            return;
        }

        try {
            onConfigParsed(parseShareCode(trimmedCode));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 2000);
        } catch {
            setError("That isn't a valid share code. Copy it again from CS2's crosshair settings.");
        }
    };

    return (
        <form onSubmit={handleParse}>
            <div className="import-line">
                <input
                    type="text"
                    className="field"
                    aria-label="Share code to import"
                    value={shareCode}
                    onChange={(e) => setShareCode(e.target.value)}
                    placeholder="CS... or CSGO-xxxxx-xxxxx-..."
                    spellCheck={false}
                    autoComplete="off"
                />
                <button type="submit" className="btn">Import</button>
            </div>
            <p className="message" data-error={error ? true : undefined} role="status">
                {error || (success ? 'Crosshair imported.' : '')}
            </p>
        </form>
    );
};

export default CodeParser;
