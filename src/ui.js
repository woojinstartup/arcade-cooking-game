export function addFloatingText(
  state,
  text,
  x,
  y,
  color = "#fff4c7",
  life = 0.85,
  vy = -26
) {
  state.floatingTexts.push({ text, x, y, color, life, maxLife: life, vy });
}

export function addPopEffect(state, x, y, color = "#ffffff", life = 0.2) {
  state.popEffects.push({ x, y, color, life, maxLife: life });
}

export function updateUiEffects(state, dt) {
  for (let i = state.floatingTexts.length - 1; i >= 0; i -= 1) {
    const item = state.floatingTexts[i];
    item.life -= dt;
    item.y += item.vy * dt;
    if (item.life <= 0) {
      state.floatingTexts.splice(i, 1);
    }
  }

  for (let i = state.popEffects.length - 1; i >= 0; i -= 1) {
    const item = state.popEffects[i];
    item.life -= dt;
    if (item.life <= 0) {
      state.popEffects.splice(i, 1);
    }
  }
}
