export const LAYOUT = {
  hud: { x: 12, y: 8, w: 616, h: 40 },
  hintPanel: { x: 12, y: 54, w: 196, h: 196 },
  kitchenPanel: { x: 218, y: 54, w: 410, h: 196 },
  ingredientsPanel: { x: 12, y: 254, w: 616, h: 98 },
  ingredientSlotStart: { x: 20, y: 286, w: 68, h: 58, gap: 8 },
  potSprite: { x: 360, y: 122, w: 104, h: 86 },
  ajumma: { x: 476, y: 70, w: 146, h: 176 },
  startButton: { x: 245, y: 286, w: 150, h: 44 }
};

export function getIngredientSlotRect(index) {
  const { ingredientSlotStart } = LAYOUT;
  return {
    x: ingredientSlotStart.x + index * (ingredientSlotStart.w + ingredientSlotStart.gap),
    y: ingredientSlotStart.y,
    w: ingredientSlotStart.w,
    h: ingredientSlotStart.h
  };
}

export function getPotHitRect() {
  return {
    x: LAYOUT.potSprite.x - 14,
    y: LAYOUT.potSprite.y - 16,
    w: LAYOUT.potSprite.w + 28,
    h: LAYOUT.potSprite.h + 28
  };
}

export function getStartButtonRect() {
  return { ...LAYOUT.startButton };
}

export function getPotCenter() {
  return {
    x: LAYOUT.potSprite.x + LAYOUT.potSprite.w / 2,
    y: LAYOUT.potSprite.y + LAYOUT.potSprite.h / 2
  };
}
