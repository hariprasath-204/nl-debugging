"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  alpha: number;
  targetAlpha: number;
  alphaSpeed: number;
  color: string;
  angle: number;
  spinSpeed: number;
}

interface CodeRune {
  x: number;
  y: number;
  text: string;
  speedY: number;
  alpha: number;
  size: number;
  rotation: number;
  rotSpeed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  alpha: number;
  active: boolean;
}

export function LandingBackgroundAnimation() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Mouse coordinates for interactive starfield connection
    const mouse = { x: -1000, y: -1000, active: false };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const handleMouseLeave = () => {
      mouse.active = false;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave, { passive: true });

    // Gold & ember color palette
    const colors = [
      "rgba(255, 215, 0,",     // Pure Gold
      "rgba(231, 202, 122,",   // Warm Bright Gold
      "rgba(255, 242, 204,",   // Champagne White
      "rgba(245, 158, 11,",    // Amber Flame
      "rgba(197, 160, 89,",    // Antique Bronze
    ];

    // Initialize 65 golden embers
    const particleCount = Math.min(75, Math.floor(width / 22));
    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.2 + 0.8,
        speedY: -(Math.random() * 0.45 + 0.15),
        speedX: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.7 + 0.2,
        targetAlpha: Math.random() * 0.8 + 0.2,
        alphaSpeed: Math.random() * 0.015 + 0.005,
        color: colors[Math.floor(Math.random() * colors.length)],
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.02,
      });
    }

    // Code & Magic Runes
    const runeTexts = [
      "01", "0x26", "</>", "{ }", "λ", "✦", "void*", "cout<<", "cin>>",
      "dp[i]", "std::", "int", "O(1)", "return", "#include", "vector",
    ];
    const runes: CodeRune[] = [];
    const runeCount = Math.min(14, Math.floor(width / 110));
    for (let i = 0; i < runeCount; i++) {
      runes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        text: runeTexts[Math.floor(Math.random() * runeTexts.length)],
        speedY: -(Math.random() * 0.3 + 0.12),
        alpha: Math.random() * 0.14 + 0.04,
        size: Math.random() * 4 + 11,
        rotation: (Math.random() - 0.5) * 0.4,
        rotSpeed: (Math.random() - 0.5) * 0.003,
      });
    }

    // Shooting stars
    const shootingStars: ShootingStar[] = [];
    const spawnShootingStar = () => {
      shootingStars.push({
        x: Math.random() * width * 0.8,
        y: Math.random() * height * 0.3,
        length: Math.random() * 90 + 70,
        speed: Math.random() * 8 + 7,
        angle: (Math.PI / 4) + (Math.random() - 0.5) * 0.2,
        alpha: 1,
        active: true,
      });
    };

    let lastShootingStarTime = Date.now();
    const shootingStarInterval = 4500; // Occurs every 4.5 seconds

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Shooting Stars
      const now = Date.now();
      if (now - lastShootingStarTime > shootingStarInterval) {
        spawnShootingStar();
        lastShootingStarTime = now + (Math.random() * 2000 - 1000);
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        if (!star.active) continue;

        const tailX = star.x - Math.cos(star.angle) * star.length;
        const tailY = star.y - Math.sin(star.angle) * star.length;

        const gradient = ctx.createLinearGradient(star.x, star.y, tailX, tailY);
        gradient.addColorStop(0, `rgba(255, 235, 140, ${star.alpha})`);
        gradient.addColorStop(0.3, `rgba(255, 215, 0, ${star.alpha * 0.6})`);
        gradient.addColorStop(1, "rgba(255, 215, 0, 0)");

        ctx.beginPath();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.8;
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Glow head
        ctx.beginPath();
        ctx.arc(star.x, star.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        star.x += Math.cos(star.angle) * star.speed;
        star.y += Math.sin(star.angle) * star.speed;
        star.alpha -= 0.012;

        if (star.alpha <= 0 || star.x > width || star.y > height) {
          star.active = false;
          shootingStars.splice(i, 1);
        }
      }

      // 2. Draw Code & Magic Runes
      ctx.font = "12px 'Cinzel', monospace";
      for (const rune of runes) {
        ctx.save();
        ctx.translate(rune.x, rune.y);
        ctx.rotate(rune.rotation);
        ctx.fillStyle = `rgba(231, 202, 122, ${rune.alpha})`;
        ctx.fillText(rune.text, 0, 0);
        ctx.restore();

        rune.y += rune.speedY;
        rune.rotation += rune.rotSpeed;

        if (rune.y < -30) {
          rune.y = height + 20;
          rune.x = Math.random() * width;
        }
      }

      // 3. Connect particles with subtle golden threads
      const maxConnectDist = 85;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxConnectDist) {
            const lineAlpha = (1 - dist / maxConnectDist) * 0.12;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 215, 0, ${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        // Connect to mouse pointer if within range
        if (mouse.active) {
          const mdx = particles[i].x - mouse.x;
          const mdy = particles[i].y - mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 140) {
            const mAlpha = (1 - mdist / 140) * 0.22;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 235, 120, ${mAlpha})`;
            ctx.lineWidth = 0.9;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw and update Ember Particles
      for (const p of particles) {
        // Alpha breathing
        if (p.alpha < p.targetAlpha) {
          p.alpha += p.alphaSpeed;
        } else {
          p.alpha -= p.alphaSpeed;
          if (p.alpha <= 0.1) {
            p.targetAlpha = Math.random() * 0.8 + 0.2;
          }
        }

        // Draw glowing particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = p.radius * 3.5;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Position updates with subtle sin wave drift
        p.angle += p.spinSpeed;
        p.x += p.speedX + Math.sin(p.angle) * 0.25;
        p.y += p.speedY;

        // Wrap around top to bottom
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Dynamic Interactive HTML5 Starfield & Ember Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Layer 1: Ambient Golden Core Nebula (Slow breathing pulse) */}
      <div className="absolute top-[12%] left-1/2 -translate-x-1/2 w-[650px] sm:w-[900px] h-[450px] sm:h-[600px] rounded-full bg-gradient-to-tr from-[#ffd700]/12 via-[#c5a059]/10 to-transparent blur-[140px] pointer-events-none animate-pulse [animation-duration:8s]" />

      {/* Layer 2: Mystic Royal Indigo Orb (Top Left floating aura) */}
      <div className="absolute -top-[10%] -left-[10%] w-[500px] sm:w-[700px] h-[500px] sm:h-[700px] rounded-full bg-gradient-to-br from-indigo-900/20 via-purple-900/10 to-transparent blur-[160px] pointer-events-none animate-[mistDrift_24s_ease-in-out_infinite]" />

      {/* Layer 3: Warm Dragon Flame Amber Orb (Bottom Right rotating aura) */}
      <div className="absolute top-[45%] -right-[10%] w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] rounded-full bg-gradient-to-bl from-amber-900/15 via-[#c5a059]/10 to-transparent blur-[150px] pointer-events-none animate-[mistDrift_28s_ease-in-out_infinite_reverse]" />

      {/* Layer 4: Deep Void Vignette for Edge Contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(6,7,10,0.5)_60%,rgba(6,7,10,0.92)_100%)] pointer-events-none" />

      {/* Layer 5: Subtle Magical Cyber Grid Lines at the base of the Hero */}
      <div
        className="absolute top-0 left-0 right-0 h-[800px] pointer-events-none opacity-25"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(197, 160, 89, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(197, 160, 89, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse at 50% 30%, black 15%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 30%, black 15%, transparent 70%)",
        }}
      />
    </div>
  );
}
