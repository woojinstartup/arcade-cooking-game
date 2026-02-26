import { INTERNAL_HEIGHT, INTERNAL_WIDTH } from "./constants.js";
import { INGREDIENTS } from "./data.js";
import { getIngredientSlotRect, getPotHitRect, getStartButtonRect } from "./layout.js";
import { pointInRect } from "./utils.js";

function getPointerPosition(event, canvas) {
  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  const x = (event.offsetX * INTERNAL_WIDTH) / width;
  const y = (event.offsetY * INTERNAL_HEIGHT) / height;
  return { x: Math.floor(x), y: Math.floor(y) };
}

function getIngredientIndexAt(x, y) {
  for (let i = 0; i < INGREDIENTS.length; i += 1) {
    const rect = getIngredientSlotRect(i);
    if (pointInRect(x, y, rect)) {
      return i;
    }
  }
  return -1;
}

export function initInput(canvas, state, handlers) {
  const onMouseMove = (event) => {
    const pointer = getPointerPosition(event, canvas);
    state.lastMouse = pointer;
    if (state.drag.active) {
      state.drag.x = pointer.x;
      state.drag.y = pointer.y;
    }
  };

  const onMouseDown = (event) => {
    const pointer = getPointerPosition(event, canvas);
    state.lastMouse = pointer;

    if (pointInRect(pointer.x, pointer.y, getStartButtonRect())) {
      if (state.gameMode === "menu" || state.gameMode === "result") {
        handlers.onStartClick();
        return;
      }
    }

    if (state.gameMode !== "playing") {
      return;
    }

    const ingredientIndex = getIngredientIndexAt(pointer.x, pointer.y);
    if (ingredientIndex >= 0) {
      state.drag.active = true;
      state.drag.ingredientId = INGREDIENTS[ingredientIndex].id;
      state.drag.sourceIndex = ingredientIndex;
      state.drag.x = pointer.x;
      state.drag.y = pointer.y;
    }
  };

  const onMouseUp = (event) => {
    const pointer = getPointerPosition(event, canvas);
    state.lastMouse = pointer;

    if (!state.drag.active) {
      return;
    }

    if (
      state.gameMode === "playing" &&
      state.drag.ingredientId &&
      pointInRect(pointer.x, pointer.y, getPotHitRect())
    ) {
      handlers.onDropIngredient(state.drag.ingredientId, pointer.x, pointer.y);
    }

    state.drag.active = false;
    state.drag.ingredientId = null;
    state.drag.sourceIndex = -1;
  };

  const onMouseLeave = () => {
    state.drag.active = false;
    state.drag.ingredientId = null;
    state.drag.sourceIndex = -1;
  };

  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("mousedown", onMouseDown);
  canvas.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("mouseleave", onMouseLeave);

  return () => {
    canvas.removeEventListener("mousemove", onMouseMove);
    canvas.removeEventListener("mousedown", onMouseDown);
    canvas.removeEventListener("mouseup", onMouseUp);
    canvas.removeEventListener("mouseleave", onMouseLeave);
  };
}
