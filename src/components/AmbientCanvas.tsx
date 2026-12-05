import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  type: 'heart' | 'paw' | 'sparkle' | 'petal';
  color: string;
}

interface AmbientCanvasProps {
  reducedMotion?: boolean;
}

export const AmbientCanvas: React.FC<AmbientCanvasProps> = ({ reducedMotion = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const colors = [
      'rgba(232, 165, 152, ', // dusty rose
      'rgba(194, 132, 86, ',  // warm caramel
      'rgba(242, 211, 212, ', // soft blush
      'rgba(216, 178, 140, ', // biscuit
    ];

    const types: ('heart' | 'paw' | 'sparkle' | 'petal')[] = [
      'heart', 'heart', 'paw', 'sparkle', 'petal'
    ];

    const particles: Particle[] = Array.from({ length: 28 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 12 + 8,
      speedY: -(Math.random() * 0.4 + 0.15),
      speedX: (Math.random() - 0.5) * 0.25,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015,
      opacity: Math.random() * 0.4 + 0.2,
      type: types[Math.floor(Math.random() * types.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const drawHeart = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      const topCurveHeight = size * 0.3;
      c.moveTo(0, topCurveHeight);
      c.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      c.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
      c.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
      c.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      c.closePath();
      c.fill();
    };

    const drawPaw = (c: CanvasRenderingContext2D, size: number) => {
      // Main pad
      c.beginPath();
      c.ellipse(0, size * 0.2, size * 0.35, size * 0.28, 0, 0, Math.PI * 2);
      c.fill();

      // 4 toe pads
      const toeRadius = size * 0.12;
      const toeOffsets = [
        [-size * 0.3, -size * 0.15],
        [-size * 0.12, -size * 0.3],
        [size * 0.12, -size * 0.3],
        [size * 0.3, -size * 0.15],
      ];
      for (const [tx, ty] of toeOffsets) {
        c.beginPath();
        c.arc(tx, ty, toeRadius, 0, Math.PI * 2);
        c.fill();
      }
    };

    const drawSparkle = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.lineTo(size * 0.5, 0);
        c.lineTo(size * 0.1, size * 0.1);
      }
      c.closePath();
      c.fill();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotSpeed;

        if (p.y < -30) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = `${p.color}${p.opacity})`;

        if (p.type === 'heart') {
          drawHeart(ctx, p.size);
        } else if (p.type === 'paw') {
          drawPaw(ctx, p.size);
        } else if (p.type === 'sparkle') {
          drawSparkle(ctx, p.size);
        } else {
          // Petal / dot
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.4, p.size * 0.2, Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-70"
    />
  );
};
