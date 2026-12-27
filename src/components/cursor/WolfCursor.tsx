import { useEffect, useRef, useState } from 'react';
import { usePrefsStore } from '@/core/stores';
import styles from './WolfCursor.module.css';

interface SnowFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  spin: number;
  crystal: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="option"], summary, label';
const TEXT_INPUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rot: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a) * radius;
    const dy = Math.sin(a) * radius;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
  ctx.restore();
}

export function WolfCursor() {
  const [finePointer, setFinePointer] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches,
  );
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wolfRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<SnowFlake[]>([]);
  const posRef = useRef({
    x: -120,
    y: -120,
    lastSpawnX: -120,
    lastSpawnY: -120,
  });
  const rafRef = useRef(0);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mql = window.matchMedia('(pointer: fine)');
    const sync = () => setFinePointer(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!finePointer) {
      document.documentElement.classList.remove('wolf-cursor-active');
      return;
    }
    document.documentElement.classList.add('wolf-cursor-active');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const isReducedMotion = () => {
      const pref = usePrefsStore.getState().reduceMotion;
      if (pref !== null) return pref;
      return (
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    };

    const tick = () => {
      const list = particlesRef.current;
      if (!canvas || !ctx) {
        rafRef.current = 0;
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]!;
        p.life += 1 / 60;
        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.028;
        p.x += p.vx + Math.sin(p.life * 6 + p.rot) * 0.16;
        p.y += p.vy;
        p.rot += p.spin;

        const t = 1 - p.life / p.maxLife;
        const opacity = p.alpha * t * t;

        if (p.crystal) {
          ctx.strokeStyle = `rgba(232, 244, 252, ${opacity.toFixed(3)})`;
          ctx.lineWidth = 1.05;
          drawCrystal(ctx, p.x, p.y, p.size, p.rot);
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(246, 250, 255, ${opacity.toFixed(3)})`);
          grad.addColorStop(
            0.55,
            `rgba(202, 224, 240, ${(opacity * 0.45).toFixed(3)})`,
          );
          grad.addColorStop(1, 'rgba(180, 210, 232, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    const spawnSnow = (x: number, y: number, vx: number, vy: number) => {
      const list = particlesRef.current;
      const count = Math.min(
        3,
        Math.max(1, Math.floor(Math.hypot(vx, vy) / 7)),
      );
      for (let i = 0; i < count; i++) {
        if (list.length >= 135) list.shift();
        const isCrystal = Math.random() < 0.24;
        list.push({
          x: x + 14 + (Math.random() - 0.5) * 10,
          y: y + 14 + (Math.random() - 0.5) * 10,
          vx: -vx * 0.08 + (Math.random() - 0.5) * 0.9,
          vy: -vy * 0.08 + (Math.random() - 0.3) * 0.8,
          size: isCrystal
            ? 2.4 + Math.random() * 2.8
            : 3.2 + Math.random() * 5.2,
          alpha: isCrystal ? 0.85 : 0.72,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.45,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.08,
          crystal: isCrystal,
        });
      }
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (
        e.pointerType &&
        e.pointerType !== 'mouse' &&
        e.pointerType !== 'pen'
      ) {
        return;
      }
      const rawTarget = e.target;
      const target = rawTarget instanceof Element ? rawTarget : null;
      const overBlocked =
        target instanceof HTMLElement &&
        (target.tagName === 'IFRAME' ||
          TEXT_INPUT_TAGS.has(target.tagName) ||
          target.isContentEditable);

      if (overBlocked) {
        setVisible(false);
        return;
      }

      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      if (wolfRef.current) {
        wolfRef.current.style.transform = `translate3d(${e.clientX - 3}px, ${e.clientY - 5}px, 0)`;
      }

      setVisible(true);
      setInteractive(Boolean(target?.closest(INTERACTIVE_SELECTOR)));

      const dx = e.clientX - posRef.current.lastSpawnX;
      const dy = e.clientY - posRef.current.lastSpawnY;
      if (Math.hypot(dx, dy) >= 5 && !isReducedMotion()) {
        posRef.current.lastSpawnX = e.clientX;
        posRef.current.lastSpawnY = e.clientY;
        spawnSnow(e.clientX, e.clientY, dx, dy);
      }
    };

    const onPointerDown = () => setPressed(true);
    const onPointerUp = () => setPressed(false);
    const onMouseLeave = () => {
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('blur', onMouseLeave);

    return () => {
      document.documentElement.classList.remove('wolf-cursor-active');
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('blur', onMouseLeave);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [finePointer]);

  if (!finePointer) {
    return null;
  }

  const wolfCls = [
    styles.wolfPointer,
    visible ? styles.wolfVisible : '',
    interactive ? styles.wolfInteractive : '',
    pressed ? styles.wolfPressed : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <canvas
        ref={canvasRef}
        className={styles.trailCanvas}
        aria-hidden="true"
      />
      <div ref={wolfRef} className={wolfCls} aria-hidden="true">
        <div className={styles.wolfInner}>
          {/* Sculpted silver-slate wolf bust with pointed snout tip anchored at hotspot (4,4) */}
          <svg viewBox="0 0 64 64" width="44" height="44" fill="none">
            <defs>
              <linearGradient
                id="wolf-coat"
                x1="4"
                y1="6"
                x2="54"
                y2="58"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#E4EBF2" />
                <stop offset="38%" stopColor="#8E9AA8" />
                <stop offset="76%" stopColor="#3B424D" />
                <stop offset="100%" stopColor="#1B1F26" />
              </linearGradient>
              <linearGradient
                id="wolf-shadow"
                x1="14"
                y1="22"
                x2="56"
                y2="58"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#56606E" />
                <stop offset="100%" stopColor="#14181E" />
              </linearGradient>
              <linearGradient
                id="wolf-frost"
                x1="6"
                y1="10"
                x2="46"
                y2="48"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#F5FAFF" />
                <stop offset="100%" stopColor="#A9BACB" />
              </linearGradient>
            </defs>

            {/* Thick neck mane & back ruff tufts */}
            <path
              d="M29 2 L37 13 L41 13 L51 5 L47 22 L57 28 L51 33 L60 41 L48 45 L56 54 L42 53 L44 62 L31 52 L23 59 L22 46 L13 41 L18 34 L8 25 L12 20 L6 14 L4 7 L14 9 L24 12 Z"
              fill="url(#wolf-coat)"
              stroke="#12151B"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            {/* Darker cheek & jaw shading */}
            <path
              d="M15 24 L27 26 L42 44 L36 53 L26 45 L18 34 Z"
              fill="url(#wolf-shadow)"
              opacity="0.82"
            />
            {/* Silver-white muzzle bridge & snow-frosted forehead highlight */}
            <path
              d="M6 9 L16 11 L25 15 L33 17 L45 11 L41 21 L28 24 L17 19 L10 14 Z"
              fill="url(#wolf-frost)"
              opacity="0.92"
            />
            {/* Inner ear fur */}
            <path d="M29 6 L35 14 L29 16 Z" fill="#232830" />
            <path d="M47 9 L44 19 L40 16 Z" fill="#232830" />
            {/* Lower jaw & fang contour */}
            <path
              d="M8 16 L21 27 L16 30 L8 23 Z"
              fill="#C3D0DE"
              opacity="0.92"
            />
            {/* Dark snout / nose tip anchored cleanly near pointer tip */}
            <path d="M4 7 L8 8.5 L6.5 11.5 L4.5 10 Z" fill="#0E1116" />
            <circle cx="6.2" cy="8.7" r="0.65" fill="#DFEAF4" />
            {/* Fierce pale-amber eye with catchlight */}
            <path d="M20 17 L26 15.5 L24 19.5 Z" fill="#0F1318" />
            <circle cx="22.8" cy="17.5" r="1.45" fill="#F4C152" />
            <circle cx="22.7" cy="17.5" r="0.6" fill="#0D0F12" />
            <circle cx="23.2" cy="17" r="0.4" fill="#FFFFFF" />
          </svg>
        </div>
      </div>
    </>
  );
}

export default WolfCursor;
