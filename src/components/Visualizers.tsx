import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../audio/AudioEngine';

export const SphereVisualizer3D: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({
    targetX: 0,
    targetY: 0,
    rotX: 0.25,
    rotY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = 420;
    const pts: { x: number; y: number; z: number; color: string; size: number }[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const colors = ['#00E5FF', '#38BDF8', '#A855F7', '#EC4899'];

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      pts.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        color: colors[i % colors.length],
        size: i % 5 === 0 ? 2.4 : 1.5,
      });
    }

    let raf = 0;
    let time = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const freq = audioEngine.getFrequencyData();
      let bass = 0;
      let mid = 0;
      for (let i = 0; i < 16; i++) bass += freq[i];
      for (let i = 16; i < 64; i++) mid += freq[i];
      bass = bass / (16 * 255);
      mid = mid / (48 * 255);

      const p = pointerRef.current;
      time += isPlaying ? 0.014 + bass * 0.015 : 0.006;
      if (!p.dragging) {
        p.rotY += 0.0045 + p.targetX * 0.015;
        p.rotX += (0.22 + p.targetY * 0.35 - p.rotX) * 0.05;
      }

      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.28 * (1 + bass * 0.16);

      const glow = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, baseR * 1.9);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      glow.addColorStop(0.5, 'rgba(168, 85, 247, 0.12)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'lighter';

      const cosY = Math.cos(p.rotY);
      const sinY = Math.sin(p.rotY);
      const cosX = Math.cos(p.rotX);
      const sinX = Math.sin(p.rotX);

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;
        const scale = 520 / (520 + z2 * baseR);
        return { sx: cx + x1 * baseR * scale, sy: cy + y2 * baseR * scale, z: z2, scale };
      };

      const drawOrbit = (tiltX: number, tiltZ: number, radiusMult: number, color: string) => {
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.08) {
          const rx = Math.cos(a) * radiusMult;
          const rz = Math.sin(a) * radiusMult;
          const ry = Math.sin(a * 3 + time * 2) * (0.04 + mid * 0.08);
          const yT = ry * Math.cos(tiltX) - rz * Math.sin(tiltX);
          const zT = rz * Math.cos(tiltX) + ry * Math.sin(tiltX);
          const xT = rx * Math.cos(tiltZ) - yT * Math.sin(tiltZ);
          const yFinal = yT * Math.cos(tiltZ) + rx * Math.sin(tiltZ);
          const proj = project(xT, yFinal, zT);
          if (a === 0) ctx.moveTo(proj.sx, proj.sy);
          else ctx.lineTo(proj.sx, proj.sy);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      };

      drawOrbit(0.45, 0.25, 1.42 + bass * 0.08, 'rgba(0, 229, 255, 0.45)');
      drawOrbit(-0.55, -0.3, 1.55 + mid * 0.1, 'rgba(168, 85, 247, 0.42)');
      drawOrbit(1.1, 0.6, 1.28, 'rgba(236, 72, 153, 0.32)');

      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        for (let t = -1; t <= 1; t += 0.035) {
          const x = t;
          const wave = Math.sin(t * 4.5 + time * 2.5 + r * 2.1) * (0.28 + bass * 0.32) * (1 - t * t * 0.6);
          const z = Math.cos(t * 3.5 + time * 1.8 + r) * 0.25;
          const proj = project(x, wave, z);
          if (t === -1) ctx.moveTo(proj.sx, proj.sy);
          else ctx.lineTo(proj.sx, proj.sy);
        }
        ctx.strokeStyle =
          r === 0 ? 'rgba(0,229,255,0.85)' : r === 1 ? 'rgba(168,85,247,0.8)' : 'rgba(236,72,153,0.75)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      pts.forEach((pt, idx) => {
        const band = freq[idx % 64] / 255;
        const pulse = 1 + band * (isPlaying ? 0.3 : 0.06);
        const proj = project(pt.x * pulse, pt.y * pulse, pt.z * pulse);
        const alpha = Math.max(0.18, Math.min(1, (1 - proj.z) * 0.65));
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, pt.size * proj.scale, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        pointerRef.current.targetX = nx;
        pointerRef.current.targetY = ny;
        if (pointerRef.current.dragging) {
          pointerRef.current.rotY += (e.clientX - pointerRef.current.lastX) * 0.01;
          pointerRef.current.rotX += (e.clientY - pointerRef.current.lastY) * 0.01;
          pointerRef.current.lastX = e.clientX;
          pointerRef.current.lastY = e.clientY;
        }
      }}
      onMouseDown={(e) => {
        pointerRef.current.dragging = true;
        pointerRef.current.lastX = e.clientX;
        pointerRef.current.lastY = e.clientY;
      }}
      onMouseUp={() => {
        pointerRef.current.dragging = false;
      }}
      onMouseLeave={() => {
        pointerRef.current.dragging = false;
        pointerRef.current.targetX = 0;
        pointerRef.current.targetY = 0;
      }}
      className="w-full h-[380px] sm:h-[440px] cursor-grab active:cursor-grabbing"
    />
  );
};

export const EqualizerRibbonCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let phase = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      const freq = audioEngine.getFrequencyData();
      let energy = 0;
      for (let i = 0; i < 32; i++) energy += freq[i];
      energy = energy / (32 * 255);
      phase += 0.025 + energy * 0.03;

      const rows = 9;
      const cols = 64;
      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const t = c / cols;
          const x = t * w;
          const amp = (24 + energy * 45) * Math.sin(t * Math.PI);
          const y = h / 2 + Math.sin(t * 7 + phase + r * 0.45) * amp + (r - rows / 2) * 5;
          if (c === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);

          if (c % 2 === 0) {
            ctx.fillStyle = t < 0.5 ? 'rgba(0, 229, 255, 0.45)' : 'rgba(168, 85, 247, 0.45)';
            ctx.fillRect(x, y, 1.8, 1.8);
          }
        }
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(0, 229, 255, 0.05)');
        grad.addColorStop(0.3, 'rgba(0, 229, 255, 0.35)');
        grad.addColorStop(0.7, 'rgba(168, 85, 247, 0.35)');
        grad.addColorStop(1, 'rgba(236, 72, 153, 0.05)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full pointer-events-none" />;
};

export const VinylHologramCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let phase = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      const freq = audioEngine.getFrequencyData();
      const wave = audioEngine.getWaveformData();
      phase += 0.03;

      const cx = w / 2;
      const cy = h / 2;
      const ringR = Math.min(w, h) * 0.31;

      const bars = 64;
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
        const val = freq[i % 96] / 255;
        const len = 8 + val * 34;
        const x1 = cx + Math.cos(angle) * (ringR + 6);
        const y1 = cy + Math.sin(angle) * (ringR + 6);
        const x2 = cx + Math.cos(angle) * (ringR + 6 + len);
        const y2 = cy + Math.sin(angle) * (ringR + 6 + len);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.7)' : 'rgba(168, 85, 247, 0.7)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      const drawSideWave = (startX: number, endX: number, color: string) => {
        ctx.beginPath();
        const steps = 40;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = startX + (endX - startX) * t;
          const sample = (wave[i * 2] - 128) / 128;
          const envelope = Math.sin(t * Math.PI);
          const y = cy + sample * 45 * envelope + Math.sin(t * 10 + phase) * 8 * envelope;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      };

      drawSideWave(8, cx - ringR - 20, 'rgba(0, 229, 255, 0.85)');
      drawSideWave(cx + ringR + 20, w - 8, 'rgba(192, 132, 252, 0.85)');

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};

export const MoodOrbCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      const freq = audioEngine.getFrequencyData();
      const pulse = (freq[4] || 40) / 255;
      t += 0.02 + pulse * 0.02;

      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.28 * (1 + pulse * 0.1);

      const orbGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.4);
      orbGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      orbGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.55)');
      orbGrad.addColorStop(0.7, 'rgba(168, 85, 247, 0.35)');
      orbGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * (i % 2 === 0 ? 0.5 : -0.4) + (i * Math.PI) / 4);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.32, r * 0.52, 0, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.65)' : 'rgba(236, 72, 153, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-[210px]" />;
};

export const MiniSpectrum: React.FC<{ barCount?: number; height?: number }> = ({
  barCount = 12,
  height = 24,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const freq = audioEngine.getFrequencyData();
      const bw = w / barCount;

      for (let i = 0; i < barCount; i++) {
        const v = Math.max(0.18, freq[i * 3] / 255);
        const bh = v * h;
        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, '#00E5FF');
        grad.addColorStop(1, '#C084FC');
        ctx.fillStyle = grad;
        ctx.fillRect(i * bw + 1, (h - bh) / 2, Math.max(2, bw - 2), bh);
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [barCount]);

  return <canvas ref={canvasRef} width={barCount * 5} height={height} className="shrink-0" />;
};
