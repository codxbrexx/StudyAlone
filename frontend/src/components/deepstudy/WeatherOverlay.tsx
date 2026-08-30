import React, { useEffect, useRef } from 'react';

export type WeatherType = 'none' | 'rain' | 'heavy-rain' | 'snow' | 'cherry-blossom' | 'autumn-leaves';

interface WeatherOverlayProps {
  type: WeatherType | string;
}

interface WeatherParticle {
  x: number;
  y: number;
  length: number;
  speed: number;
  radius: number;
  angle: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
}

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({ type }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!type || type === 'none') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle definitions based on weather type
    const particles: WeatherParticle[] = [];
    const count = type === 'heavy-rain' ? 180 : type === 'rain' ? 100 : 50;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        length: Math.random() * 20 + 10,
        speed: Math.random() * 10 + 5,
        radius: Math.random() * 3 + 1,
        angle: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        opacity: Math.random() * 0.7 + 0.3,
        color:
          type === 'cherry-blossom'
            ? '#ffb7c5'
            : type === 'autumn-leaves'
            ? '#e67e22'
            : '#ffffff',
      });
    }

    let flashCounter = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (type === 'rain' || type === 'heavy-rain') {
        // Heavy rain atmospheric lightning flash
        if (type === 'heavy-rain') {
          flashCounter++;
          if (flashCounter % 280 === 0 && Math.random() > 0.4) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.fillRect(0, 0, width, height);
          }
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = type === 'heavy-rain' ? 1.8 : 1.2;
        ctx.beginPath();

        for (const p of particles) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2, p.y + p.length);

          p.y += p.speed * (type === 'heavy-rain' ? 1.8 : 1.2);
          p.x -= 0.5;

          if (p.y > height) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        }
        ctx.stroke();
      } else if (type === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();

        for (const p of particles) {
          ctx.moveTo(p.x, p.y);
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

          p.y += Math.random() * 1.2 + 0.5;
          p.x += Math.sin(p.y * 0.02) * 0.5;

          if (p.y > height) {
            p.y = -10;
            p.x = Math.random() * width;
          }
        }
        ctx.fill();
      } else if (type === 'cherry-blossom' || type === 'autumn-leaves') {
        for (const p of particles) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.opacity;

          // Draw leaf/petal oval shape
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius * 3, p.radius * 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          p.y += Math.random() * 1.5 + 0.8;
          p.x += Math.sin(p.y * 0.015) * 1.2;
          p.angle += p.rotationSpeed;

          if (p.y > height) {
            p.y = -10;
            p.x = Math.random() * width;
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [type]);

  if (!type || type === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
};
