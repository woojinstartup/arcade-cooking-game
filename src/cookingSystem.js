import { BURN_GRACE_MULTIPLIER } from "./constants.js";
import { RECIPE_BY_ID } from "./data.js";
import { getPotCenter } from "./layout.js";
import { getOrderById, removeOrderById } from "./orderSystem.js";
import { addFloatingText, addPopEffect } from "./ui.js";
import { countBy } from "./utils.js";

function resetPot(state) {
  state.potState = "idle";
  state.pot.ingredientBuffer = [];
  state.pot.cookingRecipeId = null;
  state.pot.linkedOrderId = null;
  state.pot.totalCookingTime = 0;
  state.pot.cookingTimeLeft = 0;
  state.pot.readyElapsed = 0;
  state.pot.burnedTimer = 0;
}

function ingredientBufferMatches(buffer, requiredIngredients) {
  const expected = countBy(requiredIngredients);
  const actual = countBy(buffer);

  for (const [ingredientId, amount] of Object.entries(actual)) {
    if (!expected[ingredientId] || amount > expected[ingredientId]) {
      return { valid: false, complete: false };
    }
  }

  if (buffer.length !== requiredIngredients.length) {
    return { valid: true, complete: false };
  }

  for (const [ingredientId, amount] of Object.entries(expected)) {
    if ((actual[ingredientId] || 0) !== amount) {
      return { valid: false, complete: false };
    }
  }

  return { valid: true, complete: true };
}

function startCooking(state, recipe, orderId) {
  state.potState = "cooking";
  state.pot.cookingRecipeId = recipe.id;
  state.pot.linkedOrderId = orderId;
  state.pot.totalCookingTime = recipe.cookingTime;
  state.pot.cookingTimeLeft = recipe.cookingTime;
  state.pot.readyElapsed = 0;
}

function applySuccessScore(state, order, timingRank) {
  const { x, y } = getPotCenter();
  const baseScore = timingRank === "perfect" ? 140 : 95;
  const speedBonus = Math.floor((order.timeLeft / order.maxTime) * 80);

  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);

  const comboBonus = Math.max(0, state.combo - 1) * 20;
  const totalGain = baseScore + comboBonus + speedBonus;

  state.score += totalGain;
  addFloatingText(
    state,
    timingRank === "perfect" ? "PERFECT" : "GOOD",
    x - 28,
    y - 42,
    timingRank === "perfect" ? "#ffe97a" : "#a3ff9c",
    0.95,
    -24
  );
  addFloatingText(state, `+${totalGain}`, x - 14, y - 10, "#ffffff", 0.75, -18);

  if (state.combo >= 2) {
    addFloatingText(state, `COMBO x${state.combo}`, x - 34, y - 58, "#ffd27a", 0.9, -20);
  }
  if (speedBonus > 0) {
    addFloatingText(state, `SPEED +${speedBonus}`, x - 32, y - 26, "#8cefff", 0.9, -18);
  }
}

export function tryDropIngredient(state, ingredientId, worldX, worldY) {
  if (state.sessionEnded) {
    return false;
  }
  if (state.potState !== "idle" && state.potState !== "ingredients_added") {
    return false;
  }

  const order = getOrderById(state, state.currentActiveOrder);
  if (!order) {
    addFloatingText(state, "SELECT ORDER", worldX - 28, worldY - 14, "#ffd2bf", 0.7, -12);
    return false;
  }

  const recipe = RECIPE_BY_ID[order.recipeId];
  state.pot.ingredientBuffer.push(ingredientId);

  if (recipe.ingredients.includes(ingredientId)) {
    addPopEffect(state, worldX, worldY, "#fff4c7");
  }

  const match = ingredientBufferMatches(state.pot.ingredientBuffer, recipe.ingredients);
  if (!match.valid) {
    state.combo = 0;
    state.potState = "idle";
    state.pot.ingredientBuffer = [];
    addFloatingText(state, "WRONG!", worldX - 16, worldY - 12, "#ff9a91", 0.7, -12);
    return false;
  }

  if (match.complete) {
    startCooking(state, recipe, order.id);
  } else {
    state.potState = "ingredients_added";
  }

  return true;
}

export function handleExpiredOrdersDuringCooking(state, expiredOrderIds) {
  if (!state.pot.linkedOrderId || expiredOrderIds.length === 0) {
    return;
  }
  if (!expiredOrderIds.includes(state.pot.linkedOrderId)) {
    return;
  }

  const { x, y } = getPotCenter();
  state.combo = 0;
  addFloatingText(state, "ORDER LOST", x - 28, y - 38, "#ff8b82", 0.85, -14);
  state.potState = "burned";
  state.pot.burnedTimer = 0.42;
  state.pot.ingredientBuffer = [];
  state.pot.linkedOrderId = null;
}

export function updateCookingSystem(state, dt) {
  const { x, y } = getPotCenter();

  if (state.potState === "cooking") {
    state.pot.cookingTimeLeft -= dt;
    if (state.pot.cookingTimeLeft <= 0) {
      state.pot.cookingTimeLeft = 0;
      state.potState = "ready_to_finish";
      state.pot.readyElapsed = 0;
      addFloatingText(state, "CLICK!", x - 16, y - 40, "#fff0a5", 0.55, -10);
    }
    return;
  }

  if (state.potState === "ready_to_finish") {
    state.pot.readyElapsed += dt;
    const recipe = RECIPE_BY_ID[state.pot.cookingRecipeId];
    if (!recipe) {
      resetPot(state);
      return;
    }

    const burnTime = recipe.perfectWindow * BURN_GRACE_MULTIPLIER;
    if (state.pot.readyElapsed > burnTime) {
      state.combo = 0;
      if (state.pot.linkedOrderId) {
        removeOrderById(state, state.pot.linkedOrderId);
      }
      addFloatingText(state, "BURNED", x - 18, y - 34, "#ff756d", 0.85, -16);
      state.potState = "burned";
      state.pot.burnedTimer = 0.45;
      state.pot.ingredientBuffer = [];
    }
    return;
  }

  if (state.potState === "burned") {
    state.pot.burnedTimer -= dt;
    if (state.pot.burnedTimer <= 0) {
      resetPot(state);
    }
  }
}

export function tryClickPot(state) {
  if (state.sessionEnded) {
    return false;
  }
  const { x, y } = getPotCenter();

  if (state.potState === "cooking") {
    state.combo = 0;
    addFloatingText(state, "MISS", x - 10, y - 32, "#ffd4d1", 0.6, -10);
    return true;
  }

  if (state.potState !== "ready_to_finish") {
    return false;
  }

  const order = getOrderById(state, state.pot.linkedOrderId);
  const recipe = RECIPE_BY_ID[state.pot.cookingRecipeId];

  if (!order || !recipe) {
    resetPot(state);
    return false;
  }

  const perfectWindow = recipe.perfectWindow;
  const goodWindow = recipe.perfectWindow * 2;
  const timingOffset = state.pot.readyElapsed;

  if (timingOffset <= perfectWindow) {
    applySuccessScore(state, order, "perfect");
    removeOrderById(state, order.id);
    resetPot(state);
    return true;
  }

  if (timingOffset <= goodWindow) {
    applySuccessScore(state, order, "good");
    removeOrderById(state, order.id);
    resetPot(state);
    return true;
  }

  state.combo = 0;
  addFloatingText(state, "MISS", x - 10, y - 32, "#ffb1aa", 0.75, -14);
  removeOrderById(state, order.id);
  state.potState = "burned";
  state.pot.burnedTimer = 0.4;
  state.pot.ingredientBuffer = [];
  state.pot.linkedOrderId = null;
  return true;
}
