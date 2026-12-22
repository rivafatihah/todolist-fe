'use client';

import { useEffect, useRef } from 'react';

export default function TiltCard({
  children,
  className = '',
  maxTilt = 7,
  perspective = 1100,
  scale = 1.012,
}) {
  const areaRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const area = areaRef.current;
    const card = cardRef.current;
    if (!area || !card) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let targetRotateX = 0;
    let targetRotateY = 0;
    let active = false;

    const canTilt = () => !reducedMotion.matches;

    const apply = () => {
      frame = 0;
      if (!active || !canTilt()) return;
      card.style.transform = `perspective(${perspective}px) rotateX(${targetRotateX.toFixed(2)}deg) rotateY(${targetRotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`;
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    };

    const reset = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      active = false;
      targetRotateX = 0;
      targetRotateY = 0;
      card.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      card.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse' || !canTilt()) return;

      const rect = area.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const relativeX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const relativeY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

      active = true;
      targetRotateX = (relativeY - 0.5) * 2 * maxTilt;
      targetRotateY = (0.5 - relativeX) * 2 * maxTilt;
      card.style.transition = 'transform 90ms linear';
      schedule();
    };

    const handleMotionChange = () => {
      if (!canTilt()) reset();
    };

    area.addEventListener('pointermove', handlePointerMove);
    area.addEventListener('pointerleave', reset);
    area.addEventListener('pointercancel', reset);
    reducedMotion.addEventListener('change', handleMotionChange);
    window.addEventListener('blur', reset);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      area.removeEventListener('pointermove', handlePointerMove);
      area.removeEventListener('pointerleave', reset);
      area.removeEventListener('pointercancel', reset);
      reducedMotion.removeEventListener('change', handleMotionChange);
      window.removeEventListener('blur', reset);
      card.style.transform = '';
      card.style.transition = '';
    };
  }, [maxTilt, perspective, scale]);

  return (
    <div ref={areaRef}>
      <div
        ref={cardRef}
        className={className}
        style={{ transformOrigin: 'center', willChange: 'transform' }}
      >
        {children}
      </div>
    </div>
  );
}
