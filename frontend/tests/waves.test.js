import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { transformWithEsbuild } from "vite";

const source = await readFile(new URL("../src/Components/Waves.jsx", import.meta.url), "utf8");
const { code } = await transformWithEsbuild(source, "Waves.jsx", {
  loader: "jsx", format: "cjs", jsx: "automatic",
});

function mountWaves({ hidden = false, reducedMotion = false, width = 320, height = 240, props = {} } = {}) {
  const effects = [];
  const frames = new Map();
  const listeners = new Map();
  const paths = [];
  let nextFrame = 0;
  let coordinates = [];
  let resize;
  let disconnected = false;
  let boundsReads = 0;
  const ctx = {
    clearRect() { coordinates = []; },
    setTransform() {},
    beginPath() {},
    moveTo(x, y) { coordinates.push([x, y]); },
    lineTo(x, y) { coordinates.push([x, y]); },
    quadraticCurveTo(controlX, controlY, x, y) { coordinates.push([controlX, controlY], [x, y]); },
    stroke() { paths.push(coordinates); },
  };
  const canvas = { getContext: () => ctx, style: {} };
  const container = {
    getBoundingClientRect() {
      boundsReads++;
      return { width, height, left: 0, top: 0 };
    },
  };
  const browserEvents = {
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name, callback) {
      if (listeners.get(name) === callback) listeners.delete(name);
    },
  };
  const document = { hidden, ...browserEvents };
  const jsx = (type, props) => {
    if (props.ref) props.ref.current = type === "canvas" ? canvas : container;
    return { type, props };
  };
  const module = { exports: {} };
  runInNewContext(code, {
    module,
    require(name) {
      if (name === "react") return {
        useRef: (current) => ({ current }),
        useEffect: (effect) => effects.push(effect),
      };
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      throw new Error(`Unexpected import: ${name}`);
    },
    document,
    window: {
      ...browserEvents,
      matchMedia: () => ({ matches: reducedMotion, ...browserEvents }),
    },
    ResizeObserver: class {
      constructor(callback) { resize = callback; }
      observe() {}
      disconnect() { disconnected = true; }
    },
    requestAnimationFrame(callback) { frames.set(++nextFrame, callback); return nextFrame; },
    cancelAnimationFrame(id) { frames.delete(id); },
  });
  module.exports.default(props);
  const cleanups = effects.map((effect) => effect());
  return {
    paths, frames, listeners, document, canvas,
    resize: () => resize(),
    get disconnected() { return disconnected; },
    get boundsReads() { return boundsReads; },
    frame(time) {
      assert.equal(frames.size, 1, "exactly one animation frame should be pending");
      const [id, callback] = frames.entries().next().value;
      frames.delete(id);
      callback(time);
    },
    cleanup() { cleanups.forEach((cleanup) => cleanup?.()); },
  };
}

test("waves keep changing over time even when reduced motion is reported", () => {
  const waves = mountWaves({ reducedMotion: true });
  waves.frame(100);
  waves.frame(1100);
  assert.equal(waves.paths.length, 2);
  assert.notDeepEqual(waves.paths[0], waves.paths[1]);
  waves.cleanup();
  assert.equal(waves.frames.size, 0);
  assert.equal(waves.listeners.size, 0);
  assert.equal(waves.disconnected, true);
});

test("waves pause in hidden tabs and resume after visibility and resize changes", () => {
  const waves = mountWaves({ hidden: true });
  assert.equal(waves.frames.size, 0);
  waves.document.hidden = false;
  waves.listeners.get("visibilitychange")();
  waves.frame(100);
  waves.document.hidden = true;
  waves.listeners.get("visibilitychange")();
  assert.equal(waves.frames.size, 0);
  waves.document.hidden = false;
  waves.listeners.get("visibilitychange")();
  waves.resize();
  waves.resize();
  waves.frame(1100);
  assert.notDeepEqual(waves.paths[0], waves.paths[1]);
  waves.cleanup();
  assert.equal(waves.frames.size, 0);
});

test("large canvases have a bounded backing buffer and pointer events share a bounds read", () => {
  const waves = mountWaves({ width: 3200, height: 1800 });
  assert.ok(waves.canvas.width * waves.canvas.height <= 1920 * 1080);
  const move = waves.listeners.get("mousemove");
  const initialReads = waves.boundsReads;
  move({ clientX: 100, clientY: 100 });
  move({ clientX: 110, clientY: 110 });
  move({ clientX: 120, clientY: 120 });
  assert.equal(waves.boundsReads, initialReads);
  waves.frame(100);
  assert.equal(waves.boundsReads, initialReads + 1);
  waves.cleanup();
});

test("a 1080p viewport draws waves at full resolution", () => {
  const waves = mountWaves({ width: 1920, height: 1080 });
  assert.equal(waves.canvas.width, 1920);
  assert.equal(waves.canvas.height, 1080);
  assert.equal(waves.canvas.style.imageRendering, undefined);
  waves.cleanup();
});

test("a vertical pointer movement settles without adding horizontal motion", () => {
  const waves = mountWaves({ props: { waveAmpX: 0, waveAmpY: 0 } });
  const move = waves.listeners.get("mousemove");
  move({ clientX: 160, clientY: 60 });
  waves.frame(100);
  move({ clientX: 160, clientY: 160 });
  waves.frame(117);
  waves.frame(134);
  const initial = waves.paths[0];
  const settling = waves.paths[2];
  assert.notDeepEqual(settling, initial);
  assert.deepEqual(settling.map(([x]) => x), initial.map(([x]) => x));
  waves.cleanup();
});
