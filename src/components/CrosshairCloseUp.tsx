'use client';
import React, { useEffect, useRef, useState } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairReach } from '../utils/crosshairGeometry';
import { isDynamicStyle } from '../utils/crosshairParser';
import { restingSpread, runningSpread, useDynamicPreview } from '../utils/dynamicSpread';
import CrosshairSvg from './CrosshairSvg';

const MAX_ZOOM = 5;

const CrosshairCloseUp: React.FC<{ config: CrosshairConfig }> = ({ config }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ width: 360, height: 380 });
    const { weaponId, spread } = useDynamicPreview();

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new ResizeObserver(() => setSize({ width: el.clientWidth, height: el.clientHeight }));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const still = Math.max(1, crosshairReach(config, restingSpread(weaponId)));
    const room = Math.min(size.width, size.height) / 2 - 10;
    const fitMoving = isDynamicStyle(config.style) ? room / Math.max(still, crosshairReach(config, runningSpread(weaponId))) : room / still;
    const fit = fitMoving >= 1 ? fitMoving : Math.min(1, room / still);
    const zoom = fit >= 1 ? Math.min(MAX_ZOOM, Math.floor(fit)) : Math.round(fit * 100) / 100;

    return (
        <div ref={ref} className="view closeup" role="img" aria-label={`Crosshair enlarged ${zoom} times`}>
            <CrosshairSvg config={config} width={size.width} height={size.height} zoom={zoom} spread={spread} />
            <span className="chip closeup-zoom">{zoom}×</span>
        </div>
    );
};

export default CrosshairCloseUp;
