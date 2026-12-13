const buttonSelector = [
  "button",
  'input:is([type="button"], [type="submit"], [type="reset"], [type="image"])',
  '[role="button"]',
  '[data-slot="button"]',
  "[data-button-pulse]",
].join(", ");
const activePulses = new WeakMap();

const pulseKeyframes = [
  { transform: "scale(1)", easing: "ease-out" },
  { transform: "scale(0.96)", offset: 0.18, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
  { transform: "scale(1.035)", offset: 0.52, easing: "ease-out" },
  { transform: "scale(1)" },
];

const reducedMotionKeyframes = [
  { filter: "brightness(0.86)", easing: "ease-out" },
  { filter: "brightness(1)" },
];

export function pulseButton(event) {
  const button = event.target?.closest?.(buttonSelector);
  if (!button?.animate || button.matches(":disabled") || button.closest('[aria-disabled="true"]')) return;

  activePulses.get(button)?.cancel();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pulse = button.animate(reducedMotion ? reducedMotionKeyframes : pulseKeyframes, {
    duration: reducedMotion ? 160 : 220,
    composite: "add",
  });
  activePulses.set(button, pulse);
}
