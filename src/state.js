import { MAX_HEALTH, SHIFT_DURATION } from "./constants.js";

export function createGameState() {
  return {
    gameMode: "menu",
    potState: "idle",
    potFlashTime: 0,
    completedDishes: 0,
    combo: 0,
    bestCombo: 0,
    health: MAX_HEALTH,
    remainingTime: SHIFT_DURATION,
    gameTime: 0,
    shakeTime: 0,
    stage: {
      number: 1,
      loop: 1,
      cursor: 0,
      dishId: null,
      dishName: "",
      steps: [],
      hints: [],
      stepIndex: 0,
      stageTimeTotal: 0,
      stageTimeLeft: 0,
      stepTimeTotal: 0,
      stepTimeLeft: 0
    },
    drag: {
      active: false,
      ingredientId: null,
      sourceIndex: -1,
      x: 0,
      y: 0
    },
    lastMouse: { x: 0, y: 0 },
    floatingTexts: [],
    popEffects: []
  };
}
