// water.js - Dynamic Water Ripple Effect for Liquid Homie

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("water-ripples");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  let width, height;
  let ripples = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  window.addEventListener("resize", resize);
  resize();

  // Create a new ripple at x,y
  function createRipple(x, y) {
    // Only create ripples if we are in the 'theme-liquid' theme
    if (!document.body.classList.contains("theme-liquid")) return;

    ripples.push({
      x: x,
      y: y,
      radius: 0,
      opacity: 0.5,
      speed: Math.random() * 2 + 1,
    });
  }

  // Draw and animate ripples
  function drawRipples() {
    ctx.clearRect(0, 0, width, height);

    // We only render ripples if the body has the liquid theme
    if (document.body.classList.contains("theme-liquid")) {
      for (let i = 0; i < ripples.length; i++) {
        let r = ripples[i];

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, 2 * Math.PI);
        // The stroke color needs to be slightly visible for the SVG displacement filter to pick it up and warp the background
        ctx.lineWidth = 4;
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.opacity})`;
        ctx.stroke();

        // Emulate a secondary inner wave
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 0.6, 0, 2 * Math.PI);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(150, 200, 255, ${r.opacity * 0.5})`;
        ctx.stroke();

        r.radius += r.speed;
        r.opacity -= 0.01;
      }
    }

    // Remove dead ripples
    ripples = ripples.filter((r) => r.opacity > 0);

    requestAnimationFrame(drawRipples);
  }

  // Add ripples on mouse move
  let lastX = 0;
  let lastY = 0;

  window.addEventListener("mousemove", (e) => {
    // Distance check to prevent too many ripples from spawning at once
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (dist > 40) {
      createRipple(e.clientX, e.clientY);
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  // Start animation loop
  drawRipples();
});
