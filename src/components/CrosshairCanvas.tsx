'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairColor, isDynamicStyle, outlineColor, styleLabel } from '../utils/crosshairParser';
import { getCrosshairGeometry, groupByAlpha, Primitive } from '../utils/crosshairGeometry';
import { fireShot, setDynamicPreview, setInput, setWeapon, useDynamicPreview } from '../utils/dynamicSpread';
import { WEAPONS } from '../data/weapons';

export const BACKGROUNDS = [
  { name: 'Black', path: '/images/dark.svg' },
  { name: 'White', path: '/images/light.svg' },
  { name: 'Dust 2', path: '/images/dust.jpg' },
  { name: 'Nuke', path: '/images/nuke.jpg' },
  { name: 'Overpass', path: '/images/overpass.jpg' },
  { name: 'Ancient', path: '/images/ancient.webp' },
  { name: 'Anubis', path: '/images/anubis.webp' },
  { name: 'Cache', path: '/images/cache.webp' },
  { name: 'Dust 2 Cat', path: '/images/dust2_cat.webp' },
  { name: 'Inferno', path: '/images/inferno.webp' },
  { name: 'Mirage', path: '/images/mirage.webp' },
  { name: 'Nuke B Site', path: '/images/nuke_b_site.webp' }
];

const CURSOR_SIZE = 1088;

interface CrosshairCanvasProps {
  crosshairConfig: CrosshairConfig;
  background?: string;
}

const CrosshairCanvas: React.FC<CrosshairCanvasProps> = ({
  crosshairConfig,
  background = BACKGROUNDS[0].path
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 400 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const layerRef = useRef<HTMLCanvasElement | null>(null);
  const { enabled: dynamicPreview, spread, weaponId } = useDynamicPreview();
  const isDynamic = isDynamicStyle(crosshairConfig.style);

  useEffect(() => {
    setDynamicPreview(isDynamic);
  }, [isDynamic]);

  useEffect(() => {
    const onUp = (e: MouseEvent) => { if (e.button === 0) setInput('fire', false); };
    const onBlur = () => setInput('fire', false);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (!dynamicPreview) return;
    const moveKeys = new Set<string>();
    const isTyping = (e: KeyboardEvent) =>
      e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement;
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (isTyping(e)) return;
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) {
        if (down) moveKeys.add(key); else moveKeys.delete(key);
        setInput('move', moveKeys.size > 0);
      } else if (key === 'shift') {
        setInput('walk', down);
      } else if (key === 'c') {
        setInput('crouch', down);
      }
    };
    const onDown = onKey(true);
    const onUp = onKey(false);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      for (const input of ['move', 'walk', 'crouch'] as const) setInput(input, false);
    };
  }, [dynamicPreview]);

  useEffect(() => {
    setIsMounted(true);
    // Check if desktop on mount
    setIsDesktop(window.innerWidth > 1024);
  }, []);

  // Handle resize and check if desktop
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        const height = Math.min(400, width * 0.5);
        setCanvasSize({ width, height });
      }
      // Update desktop check on resize
      setIsDesktop(window.innerWidth > 1024);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [isMounted]);

  const drawCrosshair = useCallback((ctx: CanvasRenderingContext2D, centerX: number, centerY: number, zoom: number = 1) => {
    const { outlines, fills } = getCrosshairGeometry(crosshairConfig, centerX, centerY, zoom, spread);
    const layer = (layerRef.current ??= document.createElement('canvas'));
    layer.width = ctx.canvas.width;
    layer.height = ctx.canvas.height;
    const lctx = layer.getContext('2d');
    if (!lctx) return;

    const drawLayer = (prims: Primitive[], color: string, alpha: number) => {
      if (prims.length === 0) return;
      lctx.clearRect(0, 0, layer.width, layer.height);
      lctx.fillStyle = color;
      lctx.strokeStyle = color;
      for (const p of prims) {
        if (p.kind === 'rect') {
          lctx.fillRect(p.x, p.y, p.w, p.h);
        } else {
          lctx.beginPath();
          lctx.lineWidth = p.width;
          lctx.arc(p.cx, p.cy, p.r, p.start, p.end);
          lctx.stroke();
        }
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
    };

    for (const [alpha, prims] of groupByAlpha(outlines)) {
      drawLayer(prims, outlineColor(crosshairConfig), (crosshairConfig.outlineAlpha / 255) * alpha);
    }
    for (const [alpha, prims] of groupByAlpha(fills)) {
      drawLayer(prims, crosshairColor(crosshairConfig), (crosshairConfig.alpha / 255) * alpha);
    }
  }, [crosshairConfig, spread]);

  // Draw main crosshair (hide when hovering on desktop)
  useEffect(() => {
    if (!isMounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Only draw center crosshair if not hovering (or if on mobile)
    if (!isHovering || !isDesktop) {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      drawCrosshair(ctx, centerX, centerY);
    }

  }, [isMounted, canvasSize, isHovering, isDesktop, drawCrosshair]);

  // Draw cursor crosshair
  useEffect(() => {
    if (!isMounted || !isHovering || !isDesktop) return;

    const canvas = cursorCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size for cursor
    canvas.width = CURSOR_SIZE;
    canvas.height = CURSOR_SIZE;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw crosshair for cursor at full size
    drawCrosshair(ctx, CURSOR_SIZE / 2, CURSOR_SIZE / 2, 1);

  }, [isMounted, isHovering, isDesktop, drawCrosshair]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop) return; // Don't track mouse on mobile
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleMouseEnter = () => {
    if (isDesktop) {
      setIsHovering(true);
    }
  };

  const handleMouseLeave = () => {
    if (isDesktop) {
      setIsHovering(false);
    }
  };

if (!isMounted) {
    return (
      <div style={{
        width: '100%',
        height: '400px',
        background: '#1e1e2e',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ color: '#6b6b80' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onMouseDown={(e) => {
        // Left click only, right click does nothing.
        if (!dynamicPreview || e.button !== 0) return;
        fireShot();
        setInput('fire', true);
      }}
      style={{
        width: '100%',
        height: `${canvasSize.height}px`,
        position: 'relative',
        borderRadius: '8px',
        overflow: 'hidden',
        background: '#2E3440',
        border: '1px solid #434C5E',
        cursor: (isHovering && isDesktop) ? 'none' : 'default'
      }}
    >
      {/* Background */}
      {background && background !== '/images/dark.svg' && (
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.8,
          pointerEvents: 'none'
        }} />
      )}

      {/* Main Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          imageRendering: 'pixelated',
          pointerEvents: 'none'
        }}
      />

      {/* Cursor Crosshair - Only show on desktop when hovering */}
      {isHovering && isDesktop && (
        <canvas
          ref={cursorCanvasRef}
          style={{
            position: 'absolute',
            left: mousePos.x - CURSOR_SIZE / 2,
            top: mousePos.y - CURSOR_SIZE / 2,
            width: `${CURSOR_SIZE}px`,
            height: `${CURSOR_SIZE}px`,
            pointerEvents: 'none',
            imageRendering: 'pixelated',
            zIndex: 100
          }}
        />
      )}

      {/* Style indicator */}
      <div style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        padding: '4px 8px',
        background: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '4px',
        fontSize: '10px',
        color: '#fff',
        fontFamily: 'monospace',
        pointerEvents: 'none'
      }}>
        {styleLabel(crosshairConfig.style).toUpperCase()}{crosshairConfig.tStyleEnabled ? ' · T' : ''}
      </div>

      {isDynamic && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{ position: 'absolute', bottom: '12px', right: '12px', zIndex: 101 }}
        >
        <select
          value={weaponId}
          onChange={(e) => { setWeapon(e.target.value); e.currentTarget.blur(); }}
          title="Weapon used for the dynamic spread"
          style={{
            padding: '6px 8px',
            background: 'rgba(0, 0, 0, 0.7)',
            border: '1px solid rgba(139, 92, 246, 0.5)',
            borderRadius: '4px',
            fontSize: '11px',
            color: '#fff',
            fontFamily: 'monospace',
            cursor: 'pointer'
          }}
        >
          {WEAPONS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        </div>
      )}

      {/* Hover indicator - Only show on desktop */}
      {isDesktop && (
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          padding: '4px 8px',
          background: 'rgba(0, 0, 0, 0.7)',
          borderRadius: '4px',
          fontSize: '10px',
          color: '#fff',
          fontFamily: 'monospace',
          pointerEvents: 'none'
        }}>
          {dynamicPreview ? 'WASD run · Shift walk · C crouch · Hold left click to fire' : 'Hover to see crosshair'}
        </div>
      )}
    </div>
  );
};

export default CrosshairCanvas;