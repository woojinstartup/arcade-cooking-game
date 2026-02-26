import {
  MAX_ORDERS,
  ORDER_SPAWN_MAX,
  ORDER_SPAWN_MIN,
  ORDER_TIME_MAX,
  ORDER_TIME_MIN,
  PRE_EXPIRE_SHAKE_TIME
} from "./constants.js";
import { RECIPES } from "./data.js";
import { addFloatingText } from "./ui.js";
import { randRange } from "./utils.js";

function pickRandomRecipe() {
  const index = Math.floor(Math.random() * RECIPES.length);
  return RECIPES[index];
}

function getMostUrgentOrderId(state) {
  if (state.orders.length === 0) {
    return null;
  }
  let urgent = state.orders[0];
  for (let i = 1; i < state.orders.length; i += 1) {
    if (state.orders[i].timeLeft < urgent.timeLeft) {
      urgent = state.orders[i];
    }
  }
  return urgent.id;
}

export function spawnOrder(state) {
  if (state.sessionEnded || state.orders.length >= MAX_ORDERS) {
    return null;
  }

  const recipe = pickRandomRecipe();
  const maxTime = randRange(ORDER_TIME_MIN, ORDER_TIME_MAX);
  const order = {
    id: state.nextOrderId,
    recipeId: recipe.id,
    timeLeft: maxTime,
    maxTime,
    createdAt: state.gameTime
  };

  state.nextOrderId += 1;
  state.orders.push(order);

  if (!state.currentActiveOrder) {
    state.currentActiveOrder = order.id;
  }

  return order;
}

export function seedInitialOrders(state, count = 2) {
  const target = Math.min(MAX_ORDERS, count);
  for (let i = 0; i < target; i += 1) {
    spawnOrder(state);
  }
}

export function updateOrderSystem(state, dt) {
  const expiredOrderIds = [];

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    if (state.orders.length < MAX_ORDERS) {
      spawnOrder(state);
    }
    state.spawnTimer = randRange(ORDER_SPAWN_MIN, ORDER_SPAWN_MAX);
  }

  let hasUrgentOrder = false;

  for (let i = state.orders.length - 1; i >= 0; i -= 1) {
    const order = state.orders[i];
    order.timeLeft -= dt;

    if (order.timeLeft <= 0) {
      expiredOrderIds.push(order.id);
      state.orders.splice(i, 1);
      continue;
    }

    if (order.timeLeft <= PRE_EXPIRE_SHAKE_TIME) {
      hasUrgentOrder = true;
    }
  }

  if (hasUrgentOrder) {
    state.shakeTime = Math.max(state.shakeTime, 0.04);
  }

  if (expiredOrderIds.length > 0) {
    state.combo = 0;
    addFloatingText(state, "ORDER MISS", 86, 54, "#ff8379", 0.75, -14);
  }

  if (
    state.currentActiveOrder &&
    !state.orders.some((order) => order.id === state.currentActiveOrder)
  ) {
    state.currentActiveOrder = getMostUrgentOrderId(state);
  }

  if (!state.currentActiveOrder) {
    state.currentActiveOrder = getMostUrgentOrderId(state);
  }

  return { expiredOrderIds };
}

export function setActiveOrder(state, orderId) {
  if (state.orders.some((order) => order.id === orderId)) {
    state.currentActiveOrder = orderId;
  }
}

export function getOrderById(state, orderId) {
  return state.orders.find((order) => order.id === orderId) || null;
}

export function removeOrderById(state, orderId) {
  const index = state.orders.findIndex((order) => order.id === orderId);
  if (index === -1) {
    return false;
  }

  state.orders.splice(index, 1);
  if (state.currentActiveOrder === orderId) {
    state.currentActiveOrder = getMostUrgentOrderId(state);
  }
  return true;
}
