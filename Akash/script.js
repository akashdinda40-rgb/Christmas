// ============================================
// 1. Get HTML elements
// ============================================
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const nameBox = document.getElementById("name");
const wish = document.getElementById("wish");

// ============================================
// 2. Basic settings and variables
// ============================================
const PARTICLE_COUNT = 1400;
const SHAPES = ["tree", "wish", "name", "heart"];

let W = 0;
let H = 0;
let shape = 0;
let lastShapeChange = performance.now();

let mouseX = -999;
let mouseY = -999;

let particles = [];

// Random number between min and max
const random = (min, max) => {
  return min + Math.random() * (max - min);
};

// ============================================
// 3. Create particles
// ============================================
function createParticles() {
  particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: 0,
    y: 0,
    z: 0,

    targetX: 0,
    targetY: 0,
    targetZ: 0,

    hue: 45
  }));
}

// ============================================
// 4. Convert text into particle positions
// ============================================
function textPoints(lines) {
  const textCanvas = document.createElement("canvas");
  textCanvas.width = W;
  textCanvas.height = H;

  const textCtx = textCanvas.getContext("2d");

  const longestLine = Math.max(...lines.map(line => line.length));
  const fontSize = Math.min(
    (W * 0.9 / longestLine) * 1.7,
    120
  );

  textCtx.font = `bold ${fontSize}px Georgia, serif`;
  textCtx.textAlign = "center";
  textCtx.textBaseline = "middle";

  lines.forEach((line, index) => {
    const verticalPosition =
      H / 2 + (index - (lines.length - 1) / 2) * fontSize * 1.2;

    textCtx.fillText(line, W / 2, verticalPosition, W * 0.92);
  });

  const pixels = textCtx.getImageData(0, 0, W, H).data;
  const points = [];

  // Check every third pixel
  for (let y = 0; y < H; y += 3) {
    for (let x = 0; x < W; x += 3) {
      const alpha = pixels[(y * W + x) * 4 + 3];

      if (alpha > 128) {
        points.push([
          x - W / 2,
          y - H / 2,
          0
        ]);
      }
    }
  }

  // Shuffle points
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }

  return points;
}

// ============================================
// 5. Show the name greeting
// ============================================
function showGreeting(name) {
  wish.replaceChildren();

  const message =
    `✨ Dear ${name}, Merry Christmas and Happy New Year 2027! ` +
    "May your life be full of joy, peace and love. 🎄";

  message.split(" ").forEach((word, index) => {
    const span = document.createElement("span");

    span.textContent = word;
    span.style.animationDelay =
      `${index * 0.12}s, ${index * 0.12 + 0.8}s`;

    wish.append(span, document.createTextNode(" "));
  });

  wish.classList.add("show");
}

// ============================================
// 6. Set particle targets for each shape
// ============================================
function setShape() {
  const size = Math.min(W, H) * 0.4;
  const name = nameBox.value.trim();

  const currentShape = SHAPES[shape];

  let text = null;

  if (currentShape === "wish") {
    text = textPoints(["Merry", "Christmas"]);
  }

  if (currentShape === "name" && name) {
    text = textPoints([name]);
    showGreeting(name);
  } else {
    wish.classList.remove("show");
  }

  particles.forEach((particle, index) => {
    // Text shape
    if (text && text.length > 0) {
      const point = text[index % text.length];

      particle.targetX = point[0];
      particle.targetY = point[1];
      particle.targetZ = point[2];

      particle.hue = currentShape === "name"
        ? 190 + (index % 60)
        : 45;

      return;
    }

    // Heart shape
    if (currentShape === "heart") {
      const angle = random(0, Math.PI * 2);
      const scale = Math.sqrt(Math.random()) * size / 17;

      particle.targetX =
        16 * Math.pow(Math.sin(angle), 3) * scale;

      particle.targetY = -(
        13 * Math.cos(angle)
        - 5 * Math.cos(2 * angle)
        - 2 * Math.cos(3 * angle)
        - Math.cos(4 * angle)
      ) * scale;

      particle.targetZ = random(-size, size) * 0.15;
      particle.hue = 345;

      return;
    }

    // Christmas tree shape
    const progress = index / PARTICLE_COUNT;
    const angle = index * 0.21;

    const radius =
      size * 0.75 * progress *
      (0.75 + 0.25 * ((progress * 7) % 1));

    particle.targetX = Math.cos(angle) * radius;
    particle.targetZ = Math.sin(angle) * radius;
    particle.targetY = -size + progress * size * 1.9;

    particle.hue =
      index < 40 ? 48
      : index % 14 === 0 ? 0
      : index % 17 === 0 ? 45
      : 140;
  });
}

// ============================================
// 7. Resize canvas for screen and device
// ============================================
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  W = canvas.clientWidth;
  H = canvas.clientHeight;

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  // Draw using CSS pixel coordinates
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  setShape();
}

// ============================================
// 8. Change to the next shape
// ============================================
function nextShape() {
  shape = (shape + 1) % SHAPES.length;
  lastShapeChange = performance.now();

  setShape();
}

// Tap or click the canvas to change shape
canvas.addEventListener("pointerdown", nextShape);

// ============================================
// 9. Mouse interaction
// ============================================
canvas.addEventListener("pointermove", event => {
  const rect = canvas.getBoundingClientRect();

  mouseX = event.clientX - rect.left - W / 2;
  mouseY = event.clientY - rect.top - H / 2;
});

function resetMouse() {
  mouseX = -999;
  mouseY = -999;
}

canvas.addEventListener("pointerleave", resetMouse);
canvas.addEventListener("pointerup", resetMouse);
canvas.addEventListener("pointercancel", resetMouse);

// ============================================
// 10. Enter key: show the typed name
// ============================================
nameBox.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;

  const name = nameBox.value.trim();

  if (!name) return;

  shape = 2;
  lastShapeChange = performance.now();

  setShape();
  nameBox.blur();
});

// ============================================
// 11. Main animation loop
// ============================================
function animate(time) {
  // Automatically change shape after a delay
  const currentName = nameBox.value.trim();
  const delay = shape === 2 && currentName ? 12000 : 6000;

  if (time - lastShapeChange > delay) {
    nextShape();
  }

  // Create a fading trail
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(5, 3, 22, 0.3)";
  ctx.fillRect(0, 0, W, H);

  // Make particles glow
  ctx.globalCompositeOperation = "lighter";

  // Rotate the tree
  const isTree =
    shape === 0 ||
    (shape === 2 && !currentName);

  const rotation = isTree
    ? time / 1800
    : Math.sin(time / 1500) * 0.15;

  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  particles.forEach((particle, index) => {
    // Smoothly move towards target position
    particle.x += (particle.targetX - particle.x) * 0.06;
    particle.y += (particle.targetY - particle.y) * 0.06;
    particle.z += (particle.targetZ - particle.z) * 0.06;

    // 3D rotation around Y axis
    const rotatedX = particle.x * cos - particle.z * sin;
    const rotatedZ = particle.x * sin + particle.z * cos;

    // Perspective projection
    const perspective = 700 / (700 + rotatedZ);

    const screenX = W / 2 + rotatedX * perspective;
    const screenY = H / 2 + particle.y * perspective;

    // Mouse repulsion (visual only; does not alter particle targets)
    const dx = screenX - (W / 2 + mouseX);
    const dy = screenY - (H / 2 + mouseY);

    if (dx * dx + dy * dy < 3000) {
      const push = 0.25;
      particle.x += dx * push;
      particle.y += dy * push;
    }

    // Twinkling light
    const light = 55 + 30 * Math.sin(time / 250 + index);

    ctx.fillStyle = `hsl(${particle.hue}, 90%, ${light}%)`;

    const particleSize = Math.max(0.7, 2.4 * perspective);

    ctx.fillRect(
      screenX,
      screenY,
      particleSize,
      particleSize
    );
  });

  ctx.globalCompositeOperation = "source-over";

  requestAnimationFrame(animate);
}

// ============================================
// 12. Start the project
// ============================================
createParticles();
resizeCanvas();

window.addEventListener("resize", resizeCanvas);

requestAnimationFrame(animate);
