'use client';

import { useEffect, useRef } from 'react';

export default function Magnetic({
  children,
  className = '',
  strength = 0.28,
  maxOffset = 14,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let baseRect = null;
    let active = false;

    const canMove = () => !reducedMotion.matches;

    const apply = () => {
      frame = 0;
      if (!active || !canMove()) return;
      node.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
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
      baseRect = null;
      targetX = 0;
      targetY = 0;
      node.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      node.style.transform = 'translate3d(0, 0, 0)';
    };

    const handlePointerEnter = (event) => {
      if (event.pointerType !== 'mouse' || !canMove()) return;
      baseRect = node.getBoundingClientRect();
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse' || !canMove()) return;
      if (!baseRect) baseRect = node.getBoundingClientRect();

      const offsetX = event.clientX - (baseRect.left + baseRect.width / 2);
      const offsetY = event.clientY - (baseRect.top + baseRect.height / 2);
      const x = Math.max(-maxOffset, Math.min(maxOffset, offsetX * strength));
      const y = Math.max(-maxOffset, Math.min(maxOffset, offsetY * strength));

      active = true;
      targetX = x;
      targetY = y;
      node.style.transition = 'transform 90ms linear';
      schedule();
    };

    const handleMotionChange = () => {
      if (!canMove()) reset();
    };

    node.addEventListener('pointerenter', handlePointerEnter);
    node.addEventListener('pointermove', handlePointerMove);
    node.addEventListener('pointerleave', reset);
    node.addEventListener('pointercancel', reset);
    reducedMotion.addEventListener('change', handleMotionChange);
    window.addEventListener('blur', reset);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      node.removeEventListener('pointerenter', handlePointerEnter);
      node.removeEventListener('pointermove', handlePointerMove);
      node.removeEventListener('pointerleave', reset);
      node.removeEventListener('pointercancel', reset);
      reducedMotion.removeEventListener('change', handleMotionChange);
      window.removeEventListener('blur', reset);
      node.style.transform = '';
      node.style.transition = '';
    };
  }, [maxOffset, strength]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
