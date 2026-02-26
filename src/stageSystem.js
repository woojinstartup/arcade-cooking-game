import {
  MAX_HEALTH,
  SHAKE_ON_MISS,
  SHIFT_DURATION,
  STAGE_CLEAR_HEAL,
  STAGE_TIMEOUT_DAMAGE,
  STEP_TIMEOUT_DAMAGE,
  WRONG_INGREDIENT_DAMAGE
} from "./constants.js";
import { DISH_STAGES, INGREDIENT_BY_ID } from "./data.js";
import { LAYOUT, getPotCenter } from "./layout.js";
import { addFloatingText, addPopEffect } from "./ui.js";
import { clamp } from "./utils.js";

function clearTransientState(state) {
  state.drag.active = false;
  state.drag.ingredientId = null;
  state.drag.sourceIndex = -1;
  state.potFlashTime = 0;
  state.potState = "idle";
  state.floatingTexts.length = 0;
  state.popEffects.length = 0;
}

function buildStageInstance(template, stageLoop) {
  const speedMultiplier = Math.max(0.58, 1 - (stageLoop - 1) * 0.08);
  return {
    dishId: template.id,
    dishName: template.name,
    steps: [...template.steps],
    hints: [...template.hints],
    stepIndex: 0,
    stageTimeTotal: template.baseStageTime * speedMultiplier,
    stageTimeLeft: template.baseStageTime * speedMultiplier,
    stepTimeTotal: template.baseStepTime * speedMultiplier,
    stepTimeLeft: template.baseStepTime * speedMultiplier
  };
}

function setStageFromCursor(state) {
  const template = DISH_STAGES[state.stage.cursor];
  const stageInstance = buildStageInstance(template, state.stage.loop);
  Object.assign(state.stage, stageInstance);
}

function softFailDamage(state, amount, text) {
  const { x, y } = getPotCenter();
  state.health = Math.max(0, state.health - amount);
  state.combo = 0;
  state.shakeTime = Math.max(state.shakeTime, SHAKE_ON_MISS);
  addFloatingText(state, text, x - 34, y - 54, "#ff988f", 0.95, -16);
}

function toResult(state, message) {
  const { x, y } = getPotCenter();
  state.gameMode = "result";
  state.potState = "idle";
  state.potFlashTime = 0;
  addFloatingText(state, message, x - 46, y - 64, "#ffe8b7", 1.15, -14);
}

function moveToNextStage(state, wasClear) {
  const hintX = LAYOUT.hintPanel.x + 10;
  const hintY = LAYOUT.hintPanel.y + 16;

  if (wasClear) {
    state.completedDishes += 1;
    state.health = Math.min(MAX_HEALTH, state.health + STAGE_CLEAR_HEAL);
    addFloatingText(state, "DISH CLEARED", hintX, hintY + 28, "#ffe699", 1, -12);
  }

  state.stage.cursor += 1;
  if (state.stage.cursor >= DISH_STAGES.length) {
    state.stage.cursor = 0;
    state.stage.loop += 1;
  }

  state.stage.number += 1;
  setStageFromCursor(state);
  addFloatingText(
    state,
    `STAGE ${state.stage.number}: ${state.stage.dishName}`,
    hintX,
    hintY,
    "#cce6ff",
    1,
    -10
  );
}

export function startGame(state) {
  clearTransientState(state);
  state.gameMode = "playing";
  state.completedDishes = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.health = MAX_HEALTH;
  state.remainingTime = SHIFT_DURATION;
  state.gameTime = 0;
  state.shakeTime = 0;

  state.stage.number = 1;
  state.stage.loop = 1;
  state.stage.cursor = 0;
  setStageFromCursor(state);

  const { x, y } = getPotCenter();
  addFloatingText(state, "HELP AJUMMA!", x - 52, y - 62, "#ffe8b7", 1.1, -12);
}

export function getCurrentHint(state) {
  if (state.stage.stepIndex >= state.stage.hints.length) {
    return "Almost done! One more step!";
  }
  return state.stage.hints[state.stage.stepIndex];
}

export function getCurrentRequiredIngredient(state) {
  if (state.stage.stepIndex >= state.stage.steps.length) {
    return null;
  }
  return state.stage.steps[state.stage.stepIndex];
}

export function updateStageSystem(state, dt) {
  if (state.gameMode !== "playing") {
    return;
  }

  state.gameTime += dt;
  state.remainingTime -= dt;
  if (state.remainingTime <= 0) {
    state.remainingTime = 0;
    toResult(state, "SHIFT OVER!");
    return;
  }

  state.stage.stageTimeLeft -= dt;
  state.stage.stepTimeLeft -= dt;

  if (state.stage.stepTimeLeft <= 0) {
    state.stage.stepTimeLeft = state.stage.stepTimeTotal;
    softFailDamage(state, STEP_TIMEOUT_DAMAGE, "TOO SLOW!");
  }

  if (state.stage.stageTimeLeft <= 0) {
    softFailDamage(state, STAGE_TIMEOUT_DAMAGE, "STAGE FAILED!");
    moveToNextStage(state, false);
  }

  if (state.health <= 0) {
    state.health = 0;
    toResult(state, "OUT OF ENERGY...");
    return;
  }

  if (state.potFlashTime > 0) {
    state.potFlashTime = Math.max(0, state.potFlashTime - dt);
    if (state.potFlashTime <= 0) {
      state.potState = "idle";
    }
  }
}

export function tryDropIngredient(state, ingredientId, worldX, worldY) {
  if (state.gameMode !== "playing") {
    return false;
  }

  const requiredId = getCurrentRequiredIngredient(state);
  if (!requiredId) {
    return false;
  }

  if (ingredientId === requiredId) {
    const speedRatio = clamp(
      state.stage.stepTimeLeft / Math.max(0.001, state.stage.stepTimeTotal),
      0,
      1
    );
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.potState = "good";
    state.potFlashTime = 0.16;

    addPopEffect(state, worldX, worldY, "#fff4c7");
    const rank = speedRatio > 0.66 ? "PERFECT!" : speedRatio > 0.33 ? "GOOD!" : "OK!";
    addFloatingText(state, rank, worldX - 18, worldY - 16, "#ffe8aa", 0.85, -16);
    if (state.combo >= 2) {
      addFloatingText(
        state,
        `COMBO x${state.combo}`,
        worldX - 24,
        worldY - 32,
        "#ffdd9f",
        0.9,
        -16
      );
    }

    state.stage.stepIndex += 1;
    if (state.stage.stepIndex >= state.stage.steps.length) {
      addFloatingText(
        state,
        "DISH COMPLETE!",
        LAYOUT.kitchenPanel.x + 84,
        LAYOUT.kitchenPanel.y + 28,
        "#a7ffc9",
        0.95,
        -18
      );
      moveToNextStage(state, true);
    } else {
      state.stage.stepTimeLeft = state.stage.stepTimeTotal;
      const nextIngredient = INGREDIENT_BY_ID[state.stage.steps[state.stage.stepIndex]];
      if (nextIngredient) {
        addFloatingText(
          state,
          `Hint: ${state.stage.hints[state.stage.stepIndex]}`,
          LAYOUT.hintPanel.x + 8,
          LAYOUT.hintPanel.y + 106,
          "#cceaff",
          0.95,
          -12
        );
      }
    }
    return true;
  }

  softFailDamage(state, WRONG_INGREDIENT_DAMAGE, "WRONG INGREDIENT!");
  state.potState = "miss";
  state.potFlashTime = 0.18;
  addFloatingText(state, "-HP", worldX - 10, worldY - 20, "#ff9b92", 0.85, -18);

  if (state.health <= 0) {
    state.health = 0;
    toResult(state, "OUT OF ENERGY...");
  }
  return false;
}
