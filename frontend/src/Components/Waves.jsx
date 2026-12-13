import { useRef, useEffect } from 'react';

class Grad {
  constructor(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  dot2(x, y) {
    return this.x * x + this.y * y;
  }
}

class Noise {
  constructor(seed = 0) {
    this.grad3 = [
      new Grad(1, 1, 0),
      new Grad(-1, 1, 0),
      new Grad(1, -1, 0),
      new Grad(-1, -1, 0),
      new Grad(1, 0, 1),
      new Grad(-1, 0, 1),
      new Grad(1, 0, -1),
      new Grad(-1, 0, -1),
      new Grad(0, 1, 1),
      new Grad(0, -1, 1),
      new Grad(0, 1, -1),
      new Grad(0, -1, -1)
    ];
    this.p = [
      151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240,
      21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88,
      237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83,
      111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216,
      80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186,
      3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58,
      17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
      129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193,
      238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
      184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128,
      195, 78, 66, 215, 61, 156, 180
    ];
    this.perm = new Array(512);
    this.gradP = new Array(512);
    this.seed(seed);
  }
  seed(seed) {
    if (seed > 0 && seed < 1) seed *= 65536;
    seed = Math.floor(seed);
    if (seed < 256) seed |= seed << 8;
    for (let i = 0; i < 256; i++) {
      let v = i & 1 ? this.p[i] ^ (seed & 255) : this.p[i] ^ ((seed >> 8) & 255);
      this.perm[i] = this.perm[i + 256] = v;
      this.gradP[i] = this.gradP[i + 256] = this.grad3[v % 12];
    }
  }
  fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  lerp(a, b, t) {
    return (1 - t) * a + t * b;
  }
  perlin2(x, y) {
    let X = Math.floor(x),
      Y = Math.floor(y);
    x -= X;
    y -= Y;
    X &= 255;
    Y &= 255;
    const n00 = this.gradP[X + this.perm[Y]].dot2(x, y);
    const n01 = this.gradP[X + this.perm[Y + 1]].dot2(x, y - 1);
    const n10 = this.gradP[X + 1 + this.perm[Y]].dot2(x - 1, y);
    const n11 = this.gradP[X + 1 + this.perm[Y + 1]].dot2(x - 1, y - 1);
    const u = this.fade(x);
    return this.lerp(this.lerp(n00, n10, u), this.lerp(n01, n11, u), this.fade(y));
  }
}

const REFERENCE_FRAME_MS = 1000 / 60;
const POINTER_RADIUS = 125;
const MAX_CANVAS_PIXELS = 1920 * 1080;
const MAX_COLUMNS = 100;
const MAX_ROWS = 28;

const Waves = ({
  lineColor = 'black',
  backgroundColor = 'transparent',
  waveSpeedX = 500,
  waveSpeedY = 500,
  waveAmpX = 21,
  waveAmpY = 16,
  xGap = 15,
  yGap = 16,
  friction = 0.525,
  tension = 0.5,
  maxCursorMove = 250,
  style = {},
  className = ''
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const configRef = useRef(null);

  useEffect(() => {
    configRef.current = {
      lineColor,
      waveSpeedX,
      waveSpeedY,
      waveAmpX,
      waveAmpY,
      friction,
      tension,
      maxCursorMove,
      xGap,
      yGap,
    };
  }, [lineColor, waveSpeedX, waveSpeedY, waveAmpX, waveAmpY, friction, tension, maxCursorMove, xGap, yGap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const noise = new Noise(Math.random());
    const pointer = {
      clientX: 0, clientY: 0,
      targetX: 0, targetY: 0,
      x: 0, y: 0,
      directionX: 0, directionY: 0,
      speed: 0, pending: false, initialized: false,
    };
    let width = 0;
    let height = 0;
    let lines = [];
    let frameId = null;
    let lastFrameTime = null;
    let waveTime = 0;

    function resize() {
      const bounds = container.getBoundingClientRect();
      if (bounds.width === width && bounds.height === height) return;

      width = bounds.width;
      height = bounds.height;
      lines = [];
      if (!width || !height) {
        syncAnimation();
        return;
      }

      // Match the viewport up to 1080p so fine strokes do not need scaling.
      const rasterScale = Math.min(1, Math.sqrt(MAX_CANVAS_PIXELS / (width * height)));
      canvas.width = Math.max(1, Math.floor(width * rasterScale));
      canvas.height = Math.max(1, Math.floor(height * rasterScale));
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

      const { waveAmpY, xGap, yGap } = configRef.current;
      const paddedWidth = width + 200;
      const paddedHeight = height + Math.max(30, Math.abs(waveAmpY) * 2);
      const columnGap = Math.max(xGap, width < 768 ? 24 : 16);
      const rowGap = Math.max(yGap, 28);
      const columns = Math.min(MAX_COLUMNS, Math.ceil(paddedWidth / columnGap));
      const rows = Math.min(MAX_ROWS, Math.ceil(paddedHeight / rowGap));
      const stepX = Math.max(columnGap, paddedWidth / columns);
      const stepY = Math.max(rowGap, paddedHeight / rows);
      const xStart = (width - stepX * columns) / 2;
      const yStart = (height - stepY * rows) / 2;

      for (let column = 0; column <= columns; column++) {
        const points = [];
        const x = xStart + column * stepX;
        for (let row = 0; row <= rows; row++) {
          points.push({
            x, y: yStart + row * stepY,
            cursorX: 0, cursorY: 0,
            velocityX: 0, velocityY: 0,
            displaced: false,
          });
        }
        lines.push(points);
      }
      syncAnimation();
    }

    function followPointer(elapsed, frameStep) {
      if (!pointer.pending && !pointer.initialized) return;

      let speed = 0;
      if (pointer.pending) {
        const { left, top } = container.getBoundingClientRect();
        const x = pointer.clientX - left;
        const y = pointer.clientY - top;
        const dx = x - pointer.targetX;
        const dy = y - pointer.targetY;
        const distance = Math.hypot(dx, dy);

        if (!pointer.initialized) {
          pointer.x = x;
          pointer.y = y;
          pointer.initialized = true;
        } else if (distance) {
          pointer.directionX = dx / distance;
          pointer.directionY = dy / distance;
          speed = distance * REFERENCE_FRAME_MS / Math.max(elapsed, 1);
        }

        pointer.targetX = x;
        pointer.targetY = y;
        pointer.pending = false;
      }

      const blend = 1 - Math.pow(0.9, frameStep);
      pointer.x += (pointer.targetX - pointer.x) * blend;
      pointer.y += (pointer.targetY - pointer.y) * blend;
      pointer.speed = Math.min(100, pointer.speed + (speed - pointer.speed) * blend);
      if (pointer.speed < 0.05) pointer.speed = 0;
    }

    function drawLines(frameStep) {
      const { lineColor, waveSpeedX, waveSpeedY, waveAmpX, waveAmpY, friction, tension, maxCursorMove } = configRef.current;
      const timeX = waveTime * waveSpeedX * 0.002;
      const timeY = waveTime * waveSpeedY;
      const damping = Math.pow(friction, frameStep);
      const spring = tension * frameStep;
      const travel = 2 * frameStep;
      const strength = POINTER_RADIUS * pointer.speed * 0.00065 * frameStep;
      const radiusSquared = POINTER_RADIUS * POINTER_RADIUS;

      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      ctx.strokeStyle = lineColor;

      for (const points of lines) {
        const columnX = points[0].x;
        const sampleX = columnX * 0.002 + timeX;
        const dx = columnX - pointer.x;
        const dxSquared = dx * dx;
        const nearPointer = strength > 0 && dxSquared < radiusSquared;
        const last = points.length - 1;
        let previousX = 0;
        let previousY = 0;

        for (let index = 0; index <= last; index++) {
          const point = points[index];
          const move = noise.perlin2(sampleX, (point.y + timeY) * 0.0015) * 12;

          if (nearPointer && index > 0 && index < last) {
            const dy = point.y - pointer.y;
            const distanceSquared = dxSquared + dy * dy;
            if (distanceSquared < radiusSquared) {
              const distance = Math.sqrt(distanceSquared);
              const force = Math.cos(distance * 0.001) * (1 - distance / POINTER_RADIUS) * strength;
              point.velocityX += pointer.directionX * force;
              point.velocityY += pointer.directionY * force;
              point.displaced = true;
            }
          }

          if (point.displaced) {
            point.velocityX = (point.velocityX - point.cursorX * spring) * damping;
            point.velocityY = (point.velocityY - point.cursorY * spring) * damping;
            point.cursorX = Math.max(-maxCursorMove, Math.min(maxCursorMove, point.cursorX + point.velocityX * travel));
            point.cursorY = Math.max(-maxCursorMove, Math.min(maxCursorMove, point.cursorY + point.velocityY * travel));
            const motion = Math.abs(point.cursorX) + Math.abs(point.cursorY) + Math.abs(point.velocityX) + Math.abs(point.velocityY);
            if (motion < 0.03) {
              point.cursorX = point.cursorY = point.velocityX = point.velocityY = 0;
              point.displaced = false;
            }
          }

          const x = columnX + Math.cos(move) * waveAmpX + point.cursorX;
          const y = point.y + Math.sin(move) * waveAmpY + point.cursorY;
          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            // Adjacent segments meet halfway between control points with the same tangent.
            ctx.quadraticCurveTo(previousX, previousY, (previousX + x) / 2, (previousY + y) / 2);
          }
          previousX = x;
          previousY = y;
        }
        ctx.lineTo(previousX, previousY);
      }

      ctx.stroke();
    }

    function tick(time) {
      frameId = null;
      if (document.hidden || !lines.length) return;

      const elapsed = lastFrameTime === null ? REFERENCE_FRAME_MS : Math.min(time - lastFrameTime, 100);
      const frameStep = elapsed / REFERENCE_FRAME_MS;
      lastFrameTime = time;
      waveTime += elapsed;

      followPointer(elapsed, frameStep);
      drawLines(Math.min(frameStep, 2));
      frameId = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      if (document.hidden || !lines.length) {
        if (frameId !== null) cancelAnimationFrame(frameId);
        frameId = null;
        lastFrameTime = null;
        pointer.speed = 0;
        pointer.pending = false;
        pointer.initialized = false;
      } else if (frameId === null) {
        frameId = requestAnimationFrame(tick);
      }
    }

    function queuePointer(x, y) {
      pointer.clientX = x;
      pointer.clientY = y;
      pointer.pending = true;
    }

    function onMouseMove(event) {
      queuePointer(event.clientX, event.clientY);
    }

    function onTouchMove(event) {
      const touch = event.touches[0];
      if (touch) queuePointer(touch.clientX, touch.clientY);
    }

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    document.addEventListener('visibilitychange', syncAnimation);
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', syncAnimation);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        backgroundColor,
        ...style
      }}
      className={`absolute top-0 left-0 w-full h-full overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default Waves;
