import React, { useEffect, useRef } from 'react';

export default function FloatingLeaves() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let lastTime = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const leaves = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * 420,
      y: Math.random() * 900,
      size: 6 + (i % 5) * 1.8,
      speedY: 0.35 + Math.random() * 0.45,
      speedX: -0.25 + Math.random() * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.22,
      hue: i % 2 === 0 ? '#86EFAC' : '#4ADE80',
    }));

    const draw = (ts) => {
      animId = requestAnimationFrame(draw);
      if (ts - lastTime < 16.5) return; // Lock to 60 FPS
      lastTime = ts;

      const w = canvas.parentElement?.clientWidth || 420;
      const h = canvas.parentElement?.clientHeight || 860;
      ctx.clearRect(0, 0, w, h);

      for (const leaf of leaves) {
        leaf.y += leaf.speedY;
        leaf.swayPhase += 0.018;
        leaf.x += leaf.speedX + Math.sin(leaf.swayPhase) * 0.32;
        leaf.angle += leaf.spin;

        if (leaf.y > h + 20) {
          leaf.y = -18;
          leaf.x = Math.random() * w;
        }
        if (leaf.x < -20) leaf.x = w + 15;
        if (leaf.x > w + 20) leaf.x = -15;

        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle);
        ctx.globalAlpha = leaf.alpha;
        ctx.fillStyle = leaf.hue;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        // Delicate center vein
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-leaf.size * 0.7, 0);
        ctx.lineTo(leaf.size * 0.7, 0);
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
      className="pointer-events-none fixed inset-0 z-20 mx-auto max-w-[430px] w-full h-full"
    />
  );
}
