import React, { useEffect, useRef } from 'react';

export default function FloatingLeaves() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let lastTime = 0;
    let cssW = Math.min(window.innerWidth || 420, 430);
    let cssH = window.innerHeight || 860;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, Math.round(rect.width || Math.min(window.innerWidth || 420, 430)));
      cssH = Math.max(1, Math.round(rect.height || window.innerHeight || 860));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const leaves = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * cssW,
      y: Math.random() * cssH,
      size: 5.5 + (i % 4) * 1.5,
      speedY: 0.32 + Math.random() * 0.4,
      speedX: -0.2 + Math.random() * 0.4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.16,
      hue: i % 2 === 0 ? '#86EFAC' : '#4ADE80',
    }));

    const draw = (ts) => {
      animId = requestAnimationFrame(draw);
      if (ts - lastTime < 16.5) return;
      lastTime = ts;

      ctx.clearRect(0, 0, cssW, cssH);

      for (const leaf of leaves) {
        leaf.y += leaf.speedY;
        leaf.swayPhase += 0.016;
        leaf.x += leaf.speedX + Math.sin(leaf.swayPhase) * 0.28;
        leaf.angle += leaf.spin;

        if (leaf.y > cssH + 20) {
          leaf.y = -18;
          leaf.x = Math.random() * cssW;
        }
        if (leaf.x < -20) leaf.x = cssW + 15;
        if (leaf.x > cssW + 20) leaf.x = -15;

        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle);
        ctx.globalAlpha = leaf.alpha;
        ctx.fillStyle = leaf.hue;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-leaf.size * 0.68, 0);
        ctx.lineTo(leaf.size * 0.68, 0);
        ctx.stroke();
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 z-20 w-full max-w-[430px] h-dvh"
    />
  );
}
