'use client';
import React from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairColor, outlineColor } from '../utils/crosshairParser';
import { getCrosshairGeometry, groupByAlpha, Primitive, Spread } from '../utils/crosshairGeometry';
import { restingSpread } from '../utils/dynamicSpread';

const RESTING = restingSpread();

function PrimitiveShape({ p, color }: { p: Primitive; color: string }) {
    if (p.kind === 'rect') {
        return <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={color} shapeRendering="crispEdges" />;
    }
    return <path d={p.d} fill={color} fillRule="evenodd" />;
}

const CrosshairSvg: React.FC<{
    config: CrosshairConfig;
    width: number;
    height: number;
    zoom?: number;
    spread?: Spread;
}> = ({ config, width, height, zoom = 1, spread = RESTING }) => {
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
