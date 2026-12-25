'use client';
import React, { useMemo } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { toShareCode } from '../utils/crosshairParser';
import { useCopy } from '../utils/useCopy';

interface ShareCodeProps {
    config: CrosshairConfig;
}

const ShareCode: React.FC<ShareCodeProps> = ({ config }) => {
    const { copied, copy } = useCopy();
    const shareCode = useMemo(() => toShareCode(config), [config]);

    return (
        <>
            <input
                type="text"
                className="field"
                aria-label="Share code"
                value={shareCode}
                readOnly
                onFocus={(e) => e.currentTarget.select()}
            />
            <div className="btn-pair">
                <button type="button" className="btn" onClick={() => copy(window.location.href, 'url')}>
                    {copied === 'url' ? 'Copied' : 'Copy link'}
                </button>
                <button type="button" className="btn btn-primary" onClick={() => copy(shareCode, 'code')}>
                    {copied === 'code' ? 'Copied' : 'Copy share code'}
                </button>
            </div>
        </>
    );
};

export default ShareCode;
