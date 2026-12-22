'use client';

import { useEffect, useId, useRef } from 'react';

const HOVER_PEEL = 0.24;
const PRESS_PEEL = 0.34;
const MAX_PEEL = 0.42;
const DEFAULT_POINTER = { x: 0.34, y: 0.26 };

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function FlowerStickerArt({ back = false }) {
  const petals = [0, 60, 120, 180, 240, 300];

  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className="peel-sticker__art">
      <g transform="rotate(-8 60 60)">
        <circle
          cx="60"
          cy="60"
          r="53"
          fill={back ? 'var(--art-lilac-pale)' : 'var(--art-paper)'}
          stroke="var(--art-ink)"
          strokeOpacity={back ? 0.22 : 0.16}
          strokeWidth="1.6"
        />
        <g opacity={back ? 0.26 : 1}>
          {petals.map((angle, index) => (
            <g key={angle} transform={`rotate(${angle} 60 60)`}>
              <ellipse
                cx="60"
                cy="34"
                rx="14"
                ry="22"
                fill={index % 2 === 0 ? 'var(--art-lavender)' : 'var(--art-lilac-deep)'}
                stroke="var(--art-ink)"
                strokeWidth="2.4"
              />
              <ellipse cx="55.5" cy="27.5" rx="3.6" ry="9" fill="#ffffff" opacity="0.28" />
            </g>
          ))}
          <circle
            cx="60"
            cy="60"
            r="19"
            fill="var(--art-sage-mid)"
            stroke="var(--art-ink)"
            strokeWidth="2.4"
          />
          <path
            d="m51.5 60.5 5.5 5.5 11-12"
            fill="none"
            stroke="var(--art-forest)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="88" cy="29" r="3" fill="var(--art-lavender)" />
          <circle cx="96" cy="39" r="1.8" fill="var(--art-sage-deep)" />
        </g>
      </g>
    </svg>
  );
}

function CheckStickerArt({ back = false }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className="peel-sticker__art">
      <g transform="rotate(-7 32 32)">
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="18"
          fill="var(--art-paper)"
          stroke="var(--art-ink)"
          strokeOpacity={back ? 0.22 : 0.16}
          strokeWidth="1.6"
        />
        <g opacity={back ? 0.26 : 1}>
          <rect
            x="9"
            y="9"
            width="46"
            height="46"
            rx="14"
            fill="var(--art-sage)"
            stroke="var(--art-forest)"
            strokeWidth="2.6"
          />
          <path
            d="m20 33 8 8 16-18"
            fill="none"
            stroke="var(--art-forest)"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="49" cy="15" r="3.4" fill="var(--art-lavender)" />
        </g>
      </g>
    </svg>
  );
}

export default function PeelableSticker({
  kind = 'flower',
  autoPeel = false,
  className = '',
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const lightId = `peel-light-${uid}`;
  const flapLightId = `peel-flap-light-${uid}`;
  const rootRef = useRef(null);
  const faceRef = useRef(null);
  const flapRef = useRef(null);
  const flapShadowRef = useRef(null);
  const mainLightRef = useRef(null);
  const flapLightRef = useRef(null);

  useEffect(() => {
    const node = rootRef.current;
    const face = faceRef.current;
    const flap = flapRef.current;
    const flapShadow = flapShadowRef.current;

    if (!node || !face || !flap || !flapShadow) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sizeRef = { current: node.clientWidth || 0 };
    const cornerRef = { current: { x: 1, y: 1 } };
    const pointerRef = { current: { ...DEFAULT_POINTER } };
    const dragRef = { current: null };
    const currentRef = { current: 0 };
    const targetRef = { current: 0 };
    const velocityRef = { current: 0 };

    let frame = 0;
    let lastTime = 0;
    let hovered = false;
    let autoPlayed = false;
    let autoStartTimer = 0;
    let autoReleaseTimer = 0;
    let tapResetTimer = 0;
    let observer = null;
    let resizeObserver = null;

    const cancelAuto = () => {
      autoPlayed = true;
      if (autoStartTimer) {
        window.clearTimeout(autoStartTimer);
        autoStartTimer = 0;
      }
      if (autoReleaseTimer) {
        window.clearTimeout(autoReleaseTimer);
        autoReleaseTimer = 0;
      }
    };

    const clearTapReset = () => {
      if (tapResetTimer) {
        window.clearTimeout(tapResetTimer);
        tapResetTimer = 0;
      }
    };

    const applyLight = () => {
      const size = sizeRef.current || 1;
      const pointer = pointerRef.current;
      if (mainLightRef.current) {
        mainLightRef.current.setAttribute('x', (pointer.x * size).toFixed(1));
        mainLightRef.current.setAttribute('y', (pointer.y * size).toFixed(1));
        mainLightRef.current.setAttribute('z', (size * 1.15).toFixed(1));
      }
      if (flapLightRef.current) {
        flapLightRef.current.setAttribute('x', ((1 - pointer.x) * size).toFixed(1));
        flapLightRef.current.setAttribute('y', ((1 - pointer.y) * size).toFixed(1));
        flapLightRef.current.setAttribute('z', (size * 1.15).toFixed(1));
      }
    };

    const renderPeel = (peel) => {
      if (peel <= 0.004) {
        face.style.clipPath = '';
        flap.style.clipPath = '';
        flap.style.transform = '';
        flap.style.opacity = '0';
        flapShadow.style.opacity = '0';
        flapShadow.style.filter = '';
        return;
      }

      const size = sizeRef.current || node.clientWidth || 1;
      const { x: kx, y: ky } = cornerRef.current;
      const c = 2 * size * peel;

      let faceLocal;
      let flapLocal;

      if (c < size) {
        faceLocal = [
          [c, 0],
          [size, 0],
          [size, size],
          [0, size],
          [0, c],
        ];
        flapLocal = [
          [0, 0],
          [c, 0],
          [0, c],
        ];
      } else {
        faceLocal = [
          [size, c - size],
          [size, size],
          [c - size, size],
        ];
        flapLocal = [
          [0, 0],
          [size, 0],
          [size, c - size],
          [c - size, size],
          [0, size],
        ];
      }

      const mapPoint = ([u, v]) => [kx ? size - u : u, ky ? size - v : v];
      const toPolygon = (points) =>
        `polygon(${points
          .map(mapPoint)
          .map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`)
          .join(',')})`;

      face.style.clipPath = toPolygon(faceLocal);
      flap.style.clipPath = toPolygon(flapLocal);

      const a = kx === ky ? -1 : 1;
      const tx = kx ? (ky ? 2 * size - c : size - c) : ky ? c - size : c;
      const ty = ky ? (kx ? 2 * size - c : size - c) : kx ? c - size : c;
      flap.style.transform = `matrix(0, ${a}, ${a}, 0, ${tx.toFixed(2)}, ${ty.toFixed(2)})`;
      flap.style.opacity = '1';
      flapShadow.style.opacity = '1';

      const offset = 3 + peel * 9;
      const blur = 5 + peel * 9;
      const alpha = 0.16 + peel * 0.18;
      flapShadow.style.filter = `drop-shadow(0 ${offset.toFixed(1)}px ${blur.toFixed(1)}px rgb(0 0 0 / ${alpha.toFixed(2)}))`;
    };

    const step = (timestamp) => {
      frame = 0;

      if (reducedMotion.matches) {
        currentRef.current = 0;
        targetRef.current = 0;
        velocityRef.current = 0;
        renderPeel(0);
        return;
      }

      if (!lastTime) lastTime = timestamp;
      const dt = Math.min(0.032, Math.max(0.001, (timestamp - lastTime) / 1000));
      lastTime = timestamp;

      const dragging = Boolean(dragRef.current);
      const stiffness = dragging ? 420 : 260;
      const damping = dragging ? 38 : 24;

      const displacement = targetRef.current - currentRef.current;
      velocityRef.current += (displacement * stiffness - velocityRef.current * damping) * dt;
      currentRef.current += velocityRef.current * dt;

      if (currentRef.current < 0) {
        currentRef.current = 0;
        velocityRef.current *= -0.32;
      }
      if (currentRef.current > 0.45) {
        currentRef.current = 0.45;
        velocityRef.current = 0;
      }

      applyLight();
      renderPeel(currentRef.current);

      const settled =
        Math.abs(targetRef.current - currentRef.current) < 0.0015 &&
        Math.abs(velocityRef.current) < 0.004;

      if (settled) {
        currentRef.current = targetRef.current;
        velocityRef.current = 0;
        renderPeel(targetRef.current);
        lastTime = 0;
        return;
      }

      frame = window.requestAnimationFrame(step);
    };

    const kick = () => {
      if (reducedMotion.matches) {
        currentRef.current = 0;
        targetRef.current = 0;
        velocityRef.current = 0;
        renderPeel(0);
        return;
      }
      if (frame) return;
      lastTime = 0;
      frame = window.requestAnimationFrame(step);
    };

    const readPointer = (event) => {
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const nx = clamp((event.clientX - rect.left) / rect.width);
      const ny = clamp((event.clientY - rect.top) / rect.height);
      pointerRef.current = { x: nx, y: ny };
      return { nx, ny };
    };

    const setCornerFromPointer = (event) => {
      const position = readPointer(event);
      if (!position) return;
      cornerRef.current = {
        x: position.nx >= 0.5 ? 1 : 0,
        y: position.ny >= 0.5 ? 1 : 0,
      };
    };

    const isPointInside = (clientX, clientY) => {
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      );
    };

    const handleHover = (event) => {
      if (reducedMotion.matches || event.pointerType === 'touch') return false;
      cancelAuto();
      setCornerFromPointer(event);
      hovered = true;
      targetRef.current = HOVER_PEEL;
      kick();
      return true;
    };

    const resetHover = () => {
      if (dragRef.current) return;
      hovered = false;
      pointerRef.current = { ...DEFAULT_POINTER };
      targetRef.current = 0;
      kick();
    };

    const handlePointerEnter = (event) => {
      handleHover(event);
    };

    const handlePointerMove = (event) => {
      if (reducedMotion.matches) return;

      if (dragRef.current) {
        const drag = dragRef.current;
        if (drag.pointerId !== event.pointerId) return;
        const deltaX = event.clientX - drag.startX;
        const deltaY = event.clientY - drag.startY;
        if (Math.hypot(deltaX, deltaY) > 4) drag.moved = true;

        const { x: kx, y: ky } = cornerRef.current;
        const dirX = kx ? -1 : 1;
        const dirY = ky ? -1 : 1;
        const inward = (deltaX * dirX + deltaY * dirY) / Math.SQRT2;
        const size = sizeRef.current || node.clientWidth || 1;

        readPointer(event);
        targetRef.current = clamp(drag.startPeel + inward / (size * 0.72), 0, MAX_PEEL);
        kick();
        return;
      }

      handleHover(event);
    };

    const handlePointerDown = (event) => {
      if (reducedMotion.matches) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      cancelAuto();
      clearTapReset();
      setCornerFromPointer(event);

      const isTouch = event.pointerType === 'touch';
      hovered = !isTouch;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startPeel: isTouch ? 0.34 : Math.max(currentRef.current, HOVER_PEEL),
        moved: false,
        touch: isTouch,
      };
      targetRef.current = isTouch ? PRESS_PEEL : Math.max(targetRef.current, 0.32);

      try {
        node.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is not always available (e.g. synthetic events).
      }

      kick();
    };

    const releaseDrag = (event) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return null;

      dragRef.current = null;
      try {
        if (node.hasPointerCapture?.(event.pointerId)) {
          node.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore capture release errors.
      }
      return drag;
    };

    const handlePointerUp = (event) => {
      const drag = releaseDrag(event);
      if (!drag) return;

      if (drag.touch && !drag.moved) {
        hovered = false;
        targetRef.current = 0.42;
        kick();
        tapResetTimer = window.setTimeout(() => {
          tapResetTimer = 0;
          targetRef.current = 0;
          kick();
        }, 340);
        return;
      }

      if (!drag.touch && isPointInside(event.clientX, event.clientY)) {
        handleHover(event);
        return;
      }

      hovered = false;
      pointerRef.current = { ...DEFAULT_POINTER };
      targetRef.current = 0;
      kick();
    };

    const handlePointerCancel = (event) => {
      const drag = releaseDrag(event);
      if (!drag) return;
      clearTapReset();
      hovered = false;
      pointerRef.current = { ...DEFAULT_POINTER };
      targetRef.current = 0;
      kick();
    };

    const handlePointerLeave = (event) => {
      if (dragRef.current) return;
      if (event.pointerType === 'touch') return;
      resetHover();
    };

    const handleWindowPointerMove = (event) => {
      if (reducedMotion.matches || event.pointerType === 'touch' || dragRef.current) return;
      if (isPointInside(event.clientX, event.clientY)) {
        handleHover(event);
      } else if (hovered) {
        resetHover();
      }
    };

    const handleWindowPointerOut = (event) => {
      if (event.pointerType === 'touch' || event.relatedTarget) return;
      resetHover();
    };

    const handleWindowBlur = () => {
      resetHover();
    };

    const resetForReducedMotion = () => {
      cancelAuto();
      clearTapReset();
      dragRef.current = null;
      hovered = false;
      currentRef.current = 0;
      targetRef.current = 0;
      velocityRef.current = 0;
      renderPeel(0);
    };

    const handleMotionChange = (event) => {
      if (event.matches) resetForReducedMotion();
    };

    const startAutoPeel = () => {
      if (autoPlayed || reducedMotion.matches) return;
      autoPlayed = true;
      autoStartTimer = window.setTimeout(() => {
        autoStartTimer = 0;
        if (dragRef.current || reducedMotion.matches) return;
        cornerRef.current = { x: 1, y: 1 };
        pointerRef.current = { x: 0.74, y: 0.74 };
        targetRef.current = 0.34;
        kick();
        autoReleaseTimer = window.setTimeout(() => {
          autoReleaseTimer = 0;
          if (dragRef.current) return;
          targetRef.current = 0;
          pointerRef.current = { ...DEFAULT_POINTER };
          kick();
        }, 900);
      }, 650);
    };

    node.addEventListener('pointerenter', handlePointerEnter);
    node.addEventListener('pointermove', handlePointerMove);
    node.addEventListener('pointerdown', handlePointerDown);
    node.addEventListener('pointerup', handlePointerUp);
    node.addEventListener('pointercancel', handlePointerCancel);
    node.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerout', handleWindowPointerOut);
    window.addEventListener('blur', handleWindowBlur);
    reducedMotion.addEventListener('change', handleMotionChange);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        sizeRef.current = node.clientWidth || 0;
        if (Math.abs(currentRef.current) > 0.004) renderPeel(currentRef.current);
        applyLight();
      });
      resizeObserver.observe(node);
    }

    if (autoPeel) {
      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer?.disconnect();
            observer = null;
            startAutoPeel();
          },
          { threshold: 0.35 }
        );
        observer.observe(node);
      } else {
        startAutoPeel();
      }
    }

    sizeRef.current = node.clientWidth || 0;
    applyLight();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      cancelAuto();
      clearTapReset();
      observer?.disconnect();
      resizeObserver?.disconnect();
      node.removeEventListener('pointerenter', handlePointerEnter);
      node.removeEventListener('pointermove', handlePointerMove);
      node.removeEventListener('pointerdown', handlePointerDown);
      node.removeEventListener('pointerup', handlePointerUp);
      node.removeEventListener('pointercancel', handlePointerCancel);
      node.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerout', handleWindowPointerOut);
      window.removeEventListener('blur', handleWindowBlur);
      reducedMotion.removeEventListener('change', handleMotionChange);
    };
  }, [autoPeel]);

  const renderArt = kind === 'check' ? CheckStickerArt : FlowerStickerArt;

  return (
    <div ref={rootRef} className={`peel-sticker ${className}`} aria-hidden="true">
      <svg className="peel-sticker__defs" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id={lightId}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="blurred" />
            <feSpecularLighting
              in="blurred"
              surfaceScale="2.2"
              specularConstant="0.42"
              specularExponent="24"
              lightingColor="#ffffff"
              result="specular"
            >
              <fePointLight ref={mainLightRef} x="30" y="24" z="92" />
            </feSpecularLighting>
            <feComposite in="specular" in2="SourceAlpha" operator="in" result="specularCut" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="specularCut" />
            </feMerge>
          </filter>
          <filter
            id={flapLightId}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="blurred" />
            <feSpecularLighting
              in="blurred"
              surfaceScale="2.2"
              specularConstant="0.42"
              specularExponent="24"
              lightingColor="#ffffff"
              result="specular"
            >
              <fePointLight ref={flapLightRef} x="62" y="62" z="92" />
            </feSpecularLighting>
            <feComposite in="specular" in2="SourceAlpha" operator="in" result="specularCut" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="specularCut" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div className="peel-sticker__stage">
        <div className="peel-sticker__face-shadow">
          <div ref={faceRef} className="peel-sticker__face">
            <div className="peel-sticker__lit" style={{ filter: `url(#${lightId})` }}>
              {renderArt({ back: false })}
            </div>
          </div>
        </div>
        <div ref={flapShadowRef} className="peel-sticker__flap-shadow">
          <div ref={flapRef} className="peel-sticker__flap">
            <div className="peel-sticker__lit" style={{ filter: `url(#${flapLightId})` }}>
              {renderArt({ back: true })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
