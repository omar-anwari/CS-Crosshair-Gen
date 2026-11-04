'use client';
import React from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairColor, outlineColor } from '../utils/crosshairParser';
import { getCrosshairGeometry, groupByAlpha, NO_SPREAD, Primitive, Spread } from '../utils/crosshairGeometry';

const FULL_CIRCLE = Math.PI * 2;

function PrimitiveShape({ p, color }: { p: Primitive; color: string }) {
    if (p.kind === 'rect') {
        return <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={color} shapeRendering="crispEdges" />;
    }
    if (p.end - p.start >= FULL_CIRCLE) {
        return <circle cx={p.cx} cy={p.cy} r={p.r} fill="none" stroke={color} strokeWidth={p.width} />;
    }
    const x1 = p.cx + p.r * Math.cos(p.start);
    const y1 = p.cy + p.r * Math.sin(p.start);
    const x2 = p.cx + p.r * Math.cos(p.end);
    const y2 = p.cy + p.r * Math.sin(p.end);
    const largeArc = p.end - p.start > Math.PI ? 1 : 0;
    return (
        <path
            d={`M ${x1} ${y1} A ${p.r} ${p.r} 0 ${largeArc} 1 ${x2} ${y2}`}
            fill="none"
            stroke={color}
            strokeWidth={p.width}
        />
    );
}

const CrosshairSvg: React.FC<{
    config: CrosshairConfig;
    width: number;
    height: number;
    zoom?: number;
    spread?: Spread;
}> = ({ config, width, height, zoom = 1, spread = NO_SPREAD }) => {
    const { outlines, fills } = getCrosshairGeometry(config, width / 2, height / 2, zoom, spread);
    const fill = crosshairColor(config);
    const outline = outlineColor(config);

    return (
        <svg
            width="100%"
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="xMidYMid meet"
            style={{ position: 'absolute', top: 0, left: 0 }}
        >
            {groupByAlpha(outlines).map(([alpha, prims]) => (
                <g key={`o${alpha}`} opacity={(config.outlineAlpha / 255) * alpha}>
                    {prims.map((p, i) => <PrimitiveShape key={i} p={p} color={outline} />)}
                </g>
            ))}
            {groupByAlpha(fills).map(([alpha, prims]) => (
                <g key={`f${alpha}`} opacity={(config.alpha / 255) * alpha}>
                    {prims.map((p, i) => <PrimitiveShape key={i} p={p} color={fill} />)}
                </g>
            ))}
        </svg>
    );
};

export default CrosshairSvg;
