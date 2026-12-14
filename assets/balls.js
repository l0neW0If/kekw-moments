// Мини-версия шариков из роликов: кольцо с прорезью, вылетел шарик — появились два.
(() => {
  const canvas = document.getElementById("balls");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let size = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const R = () => size * 0.4;
  const GAP = 0.42;
  let angle = 0;
  const balls = [];
  const rand = (a, b) => a + Math.random() * (b - a);

  function spawn() {
    const a = rand(0, Math.PI * 2), s = rand(0.9, 1.5);
    balls.push({ x: 0, y: 0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, h: rand(0, 360), out: false });
  }
  spawn();

  function angDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function step(dt) {
    angle += 0.9 * dt;
    const r = size * 0.035, ring = R();
    let born = 0;
    for (const b of balls) {
      b.vy += 2.2 * dt;
      b.x += b.vx * dt * size * 0.35;
      b.y += b.vy * dt * size * 0.35;
      const d = Math.hypot(b.x, b.y);
      if (b.out) {
        if (d > size) { b.dead = true; born += 2; }
        continue;
      }
      if (d + r > ring) {
        const a = Math.atan2(b.y, b.x);
        if (Math.abs(angDiff(a, angle)) < GAP) { b.out = true; continue; }
        const nx = b.x / d, ny = b.y / d, vn = b.vx * nx + b.vy * ny;
        if (vn > 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
        b.x = nx * (ring - r); b.y = ny * (ring - r);
        const sp = Math.hypot(b.vx, b.vy), t = Math.min(Math.max(sp, 1.1), 2.2);
        b.vx *= t / sp; b.vy *= t / sp;
      }
    }
    for (let i = balls.length - 1; i >= 0; i--) if (balls[i].dead) balls.splice(i, 1);
    for (let i = 0; i < born && balls.length < 40; i++) spawn();
    if (!balls.length) spawn();
  }

  function draw() {
    const c = size / 2, ring = R(), r = size * 0.035;
    ctx.clearRect(0, 0, size, size);
    const g = ctx.createConicGradient ? ctx.createConicGradient(0, c, c) : null;
    if (g) {
      g.addColorStop(0, "#22e6ff"); g.addColorStop(0.5, "#ff2d95"); g.addColorStop(1, "#22e6ff");
    }
    ctx.lineWidth = size * 0.022;
    ctx.lineCap = "round";
    ctx.strokeStyle = g || "#ff2d95";
    ctx.shadowColor = "#9b5cff";
    ctx.shadowBlur = size * 0.05;
    ctx.beginPath();
    ctx.arc(c, c, ring, angle + GAP, angle - GAP + Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (const b of balls) {
      const x = c + b.x, y = c + b.y;
      const grad = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      grad.addColorStop(0, `hsl(${b.h} 100% 85%)`);
      grad.addColorStop(1, `hsl(${b.h} 90% 50%)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (reduce) {
    for (let i = 0; i < 400; i++) step(1 / 60);
    draw();
    return;
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    step(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
