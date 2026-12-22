'use client';

import { useEffect, useRef } from 'react';

const layers = new Set();
let rafId = 0;
let attached = false;
let reducedMotion = false;
let motionQuery;
let mobileQuery;

function resetLayer(layer) {
  if (layer.current === 0) return;
  layer.current = 0;
  layer.node.style.transform = '';
}

function updateLayers() {
  rafId = 0;
  if (typeof window === 'undefined') return;

  const viewportHeight = window.innerHeight || 1;
  const mobile = mobileQuery?.matches ?? false;

  for (const layer of layers) {
    if (reducedMotion || (layer.disableOnMobile && mobile)) {
      resetLayer(layer);
      continue;
    }

    const rect = layer.node.getBoundingClientRect();
    const baseCenter = rect.top + rect.height / 2 - layer.current;
    const progress = (baseCenter - viewportHeight / 2) / viewportHeight;
    const offset = Math.max(
      -layer.maxOffset,
      Math.min(layer.maxOffset, -progress * layer.strength)
    );

    if (Math.abs(offset - layer.current) < 0.05) continue;

    layer.current = offset;
    layer.node.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
  }
}

function scheduleUpdate() {
  if (rafId) return;
  rafId = window.requestAnimationFrame(updateLayers);
}

function handleMotionChange(event) {
  reducedMotion = event.matches;
  if (reducedMotion) {
    layers.forEach(resetLayer);
    return;
  }
  scheduleUpdate();
}

function attach() {
  if (attached || typeof window === 'undefined') return;
  attached = true;
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mobileQuery = window.matchMedia('(max-width: 767px)');
  reducedMotion = motionQuery.matches;
  motionQuery.addEventListener('change', handleMotionChange);
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  scheduleUpdate();
  document.fonts?.ready.then(() => {
    if (attached) scheduleUpdate();
  });
}

function detach() {
  if (!attached || typeof window === 'undefined') return;
  attached = false;
  motionQuery?.removeEventListener('change', handleMotionChange);
  window.removeEventListener('scroll', scheduleUpdate);
  window.removeEventListener('resize', scheduleUpdate);
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function registerLayer(layer) {
  layers.add(layer);
  attach();
  scheduleUpdate();

  return () => {
    resetLayer(layer);
    layers.delete(layer);
    if (layers.size === 0) detach();
  };
}

export default function Parallax({
  children,
  className = '',
  strength = 48,
  maxOffset = 36,
  disableOnMobile = true,
  ...rest
}) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    return registerLayer({
      node,
      strength,
      maxOffset,
      disableOnMobile,
      current: 0,
    });
  }, [strength, maxOffset, disableOnMobile]);

  return (
    <div
      ref={ref}
      className={`parallax${className ? ` ${className}` : ''}`}
      {...rest}
    >
      {children}
    </div>
  );
}
