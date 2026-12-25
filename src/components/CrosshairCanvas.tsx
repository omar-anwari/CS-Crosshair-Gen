'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CrosshairConfig } from '../types/crosshair';
import { crosshairColor, isDynamicStyle, outlineColor, styleControls, styleLabel } from '../utils/crosshairParser';
import { getCrosshairGeometry, groupByAlpha, Primitive } from '../utils/crosshairGeometry';
import { fireShot, jump, setDynamicPreview, setInput, setWeapon, useDynamicPreview } from '../utils/dynamicSpread';
import { WEAPONS } from '../data/weapons';

export const BACKGROUNDS: { name: string; path: string; agent?: string }[] = [
  { name: 'Black', path: '/images/dark.svg' },
  { name: 'White', path: '/images/light.svg' },
  { name: 'Dust 2', path: '/images/dust.jpg', agent: '/images/dust_agent.webp' },
  { name: 'Nuke', path: '/images/nuke.jpg', agent: '/images/nuke_agent.webp' },
  { name: 'Overpass', path: '/images/overpass.jpg', agent: '/images/overpass_agent.webp' },
  { name: 'Ancient', path: '/images/ancient.webp', agent: '/images/ancient_agent.webp' },
  { name: 'Anubis', path: '/images/anubis.webp', agent: '/images/anubis_agent.webp' },
  { name: 'Cache', path: '/images/cache.webp', agent: '/images/cache_agent.webp' },
  { name: 'Dust 2 Cat', path: '/images/dust2_cat.webp', agent: '/images/dust2_cat_agent.webp' },
  { name: 'Inferno', path: '/images/inferno.webp', agent: '/images/inferno_agent.webp' },
  { name: 'Mirage', path: '/images/mirage.webp', agent: '/images/mirage_agent.webp' },
  { name: 'Nuke B Site', path: '/images/nuke_b_site.webp', agent: '/images/nuke_b_site_agent.webp' }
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
  const [showAgent, setShowAgent] = useState(true);
  const layerRef = useRef<HTMLCanvasElement | null>(null);
  const { enabled: dynamicPreview, spread, weaponId } = useDynamicPreview();
  const isDynamic = isDynamicStyle(crosshairConfig.style);
  const agent = BACKGROUNDS.find((bg) => bg.path === background)?.agent;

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
    const canJump = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('button, a, summary')) return false;
      const view = containerRef.current?.getBoundingClientRect();
      return !!view && view.bottom > 0 && view.top < window.innerHeight;
    };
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
      } else if (key === ' ' && down && canJump(e)) {
        e.preventDefault();
        if (!e.repeat) jump();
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
    setIsDesktop(window.innerWidth > 1024);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = container;
      if (width > 0 && height > 0) setCanvasSize({ width, height });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth > 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
      for (const p of prims) {
        if (p.kind === 'rect') {
          lctx.fillRect(p.x, p.y, p.w, p.h);
        } else {
          lctx.fill(new Path2D(p.d), 'evenodd');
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

  useEffect(() => {
    if (!isMounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!isHovering || !isDesktop) {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      drawCrosshair(ctx, centerX, centerY);
    }

  }, [isMounted, canvasSize, isHovering, isDesktop, drawCrosshair]);

  useEffect(() => {
    if (!isMounted || !isHovering || !isDesktop) return;

    const canvas = cursorCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = CURSOR_SIZE;
    canvas.height = CURSOR_SIZE;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawCrosshair(ctx, CURSOR_SIZE / 2, CURSOR_SIZE / 2, 1);

  }, [isMounted, isHovering, isDesktop, drawCrosshair]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop) return;
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({
        x: e.clientX - rect.left - containerRef.current!.clientLeft,
        y: e.clientY - rect.top - containerRef.current!.clientTop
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

  const tracking = isHovering && isDesktop;

  return (
    <div
      ref={containerRef}
      className="view viewport"
      data-tracking={tracking || undefined}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onMouseDown={(e) => {
        if (!dynamicPreview || e.button !== 0) return;
        fireShot();
        setInput('fire', true);
      }}
    >
      {background !== BACKGROUNDS[0].path && (
        <div className="viewport-photo" style={{ backgroundImage: agent && showAgent ? `url(${agent}), url(${background})` : `url(${background})` }} />
      )}

      <canvas ref={canvasRef} className="viewport-canvas" />

      {tracking && (
        <canvas
          ref={cursorCanvasRef}
          className="viewport-cursor"
          style={{
            left: mousePos.x - CURSOR_SIZE / 2,
            top: mousePos.y - CURSOR_SIZE / 2,
            width: CURSOR_SIZE,
            height: CURSOR_SIZE
          }}
        />
      )}

      <span className="chip viewport-style">
        {styleLabel(crosshairConfig.style)}{crosshairConfig.tStyleEnabled && styleControls(crosshairConfig.style).tStyle ? ' (T)' : ''}
      </span>

      {agent && (
        <button
          type="button"
          className="chip viewport-agent"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => { setShowAgent(!showAgent); if (e.detail > 0) e.currentTarget.blur(); }}
        >
          {showAgent ? 'Hide agent' : 'Show agent'}
        </button>
      )}

      {isDynamic && (
        <select
          className="chip viewport-weapon"
          aria-label="Weapon used for the dynamic spread"
          value={weaponId}
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => { setWeapon(e.target.value); e.currentTarget.blur(); }}
        >
          {WEAPONS.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      )}

      {isDesktop && (
        <span className="chip viewport-hint">
          {dynamicPreview ? 'WASD to run, Shift to walk, C to crouch, Space to jump, hold left click to fire' : 'Move your mouse here to aim'}
        </span>
      )}
    </div>
  );
};

export default CrosshairCanvas;
