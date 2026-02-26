import { INTERNAL_HEIGHT, INTERNAL_WIDTH } from "./constants.js";
import { initInput } from "./input.js";
import { renderGame } from "./render.js";
import { startGame, tryDropIngredient, updateStageSystem } from "./stageSystem.js";
import { createGameState } from "./state.js";
import { updateUiEffects } from "./ui.js";

const canvas = document.getElementById("gameCanvas");
const presentCtx = canvas.getContext("2d");
presentCtx.imageSmoothingEnabled = false;

const RENDER_DENSITY = 3;
const gameSurface = document.createElement("canvas");
gameSurface.width = INTERNAL_WIDTH * RENDER_DENSITY;
gameSurface.height = INTERNAL_HEIGHT * RENDER_DENSITY;
const gameCtx = gameSurface.getContext("2d");
gameCtx.imageSmoothingEnabled = false;

let renderScale = 1;
let cssWidth = INTERNAL_WIDTH;
let cssHeight = INTERNAL_HEIGHT;
let displayDpr = window.devicePixelRatio || 1;

const state = createGameState();

function fitCanvasToWindow() {
  const safePad = 32;
  const availableWidth = Math.max(1, window.innerWidth - safePad);
  const availableHeight = Math.max(1, window.innerHeight - safePad);
  renderScale = Math.max(
    1,
    Math.floor(Math.min(availableWidth / INTERNAL_WIDTH, availableHeight / INTERNAL_HEIGHT))
  );
  cssWidth = INTERNAL_WIDTH * renderScale;
  cssHeight = INTERNAL_HEIGHT * renderScale;
  displayDpr = Math.max(1, window.devicePixelRatio || 1);

  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvas.width = Math.floor(cssWidth * displayDpr);
  canvas.height = Math.floor(cssHeight * displayDpr);
  presentCtx.setTransform(1, 0, 0, 1, 0, 0);
  presentCtx.imageSmoothingEnabled = false;
}

fitCanvasToWindow();
window.addEventListener("resize", fitCanvasToWindow);

initInput(canvas, state, {
  onStartClick: () => startGame(state),
  onDropIngredient: (ingredientId, x, y) => tryDropIngredient(state, ingredientId, x, y)
});

function updateGame(dt) {
  updateStageSystem(state, dt);

  if (state.shakeTime > 0) {
    state.shakeTime = Math.max(0, state.shakeTime - dt);
  }
  updateUiEffects(state, dt);
}

function presentFrame() {
  presentCtx.setTransform(displayDpr, 0, 0, displayDpr, 0, 0);
  presentCtx.clearRect(0, 0, cssWidth, cssHeight);
  presentCtx.imageSmoothingEnabled = false;
  presentCtx.drawImage(gameSurface, 0, 0, cssWidth, cssHeight);
  presentCtx.setTransform(1, 0, 0, 1, 0, 0);
}

let lastTimestamp = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  updateGame(dt);
  gameCtx.setTransform(RENDER_DENSITY, 0, 0, RENDER_DENSITY, 0, 0);
  renderGame(gameCtx, state);
  gameCtx.setTransform(1, 0, 0, 1, 0, 0);
  presentFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
