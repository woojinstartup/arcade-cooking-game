import { INTERNAL_HEIGHT, INTERNAL_WIDTH, MAX_HEALTH } from "./constants.js";
import { INGREDIENTS, INGREDIENT_BY_ID } from "./data.js";
import {
  LAYOUT,
  getIngredientSlotRect,
  getPotCenter,
  getStartButtonRect
} from "./layout.js";
import { clamp, formatTime } from "./utils.js";

const INGREDIENT_SPRITES = {
  rice_cake: {
    map: [
      "................",
      ".....wwwwww.....",
      "...wwWWWWWWww...",
      "..wwWWWWWWWWww..",
      ".wwWWWwwwwWWWww.",
      ".wWWWwwwwwwWWWw.",
      ".wWWWwwwwwwWWWw.",
      ".wwWWWWWWWWWWww.",
      ".wwWWWWWWWWWWww.",
      ".wWWWwwwwwwWWWw.",
      ".wWWWwwwwwwWWWw.",
      ".wwWWWwwwwWWWww.",
      "..wwWWWWWWWWww..",
      "...wwWWWWWWww...",
      ".....wwwwww.....",
      "................"
    ],
    palette: { w: "#fbf7ef", W: "#e3ddd0" }
  },
  gochujang: {
    map: [
      "................",
      "....rrrrrrrr....",
      "...rRRRRRRRRr...",
      "..rRRRRRRRRRRr..",
      "..rRRRRRRRRRRr..",
      "...rrrrrrrrrr...",
      ".....bbbbbb.....",
      "....bBBBBBBb....",
      "...bBBBBBBBBb...",
      "..bBBBBBBBBBBb..",
      "..bBBBBBBBBBBb..",
      "...bBBBBBBBBb...",
      "....bBBBBBBb....",
      ".....bbbbbb.....",
      "................",
      "................"
    ],
    palette: { r: "#dc5b50", R: "#bf3d35", b: "#a94134" }
  },
  fishcake: {
    map: [
      "................",
      "...yyyyyyyy.....",
      "..yyYYYYYYyy....",
      ".yyYYYYYYYYyy...",
      ".yYYYYYYYYYYy...",
      "..yyYYYYYYyy....",
      "...yyyyyyyy.....",
      ".....yy.........",
      "....yyyy........",
      "...yyyyyy.......",
      "..yyyyyyyy......",
      "...yyyyyy.......",
      "....yyyy........",
      ".....yy.........",
      "................",
      "................"
    ],
    palette: { y: "#edbf92", Y: "#c89467" }
  },
  scallion: {
    map: [
      "......gg........",
      ".....gggg.......",
      "....ggGGgg......",
      "...ggGGGGgg.....",
      "..ggGGGGGGgg....",
      ".ggGGGGGGGGgg...",
      ".gGGGGGGGGGGg...",
      "..gGGGGGGGGg....",
      "...gGGGGGGg.....",
      "....gGGGGg......",
      ".....gGGg.......",
      "......gg........",
      "................",
      "................",
      "................",
      "................"
    ],
    palette: { g: "#86d46f", G: "#5aab4d" }
  },
  cabbage: {
    map: [
      "................",
      "....gggggggg....",
      "...gGGGGGGGGg...",
      "..gGGGggggGGGg..",
      "..gGGggggggGGg..",
      ".gGGggGGGGggGGg.",
      ".gGGggGGGGggGGg.",
      ".gGGggggggggGGg.",
      ".gGGGGggggGGGGg.",
      ".gGGGGGGGGGGGGg.",
      "..gGGGGGGGGGGg..",
      "...gGGGGGGGGg...",
      "....ggGGGGgg....",
      ".....gggggg.....",
      "................",
      "................"
    ],
    palette: { g: "#b8dc8f", G: "#8fbc65" }
  },
  noodle: {
    map: [
      "................",
      "....yyyyyyyy....",
      "...yyYYYYYYyy...",
      "..yyYYyyYYYYyy..",
      "..yYYyyyyyYYYy..",
      ".yyYYyYYyYYYYyy.",
      ".yYYyyYYyyYYYYy.",
      ".yYYyYYYYyyYYYy.",
      ".yYYyYYYYyyYYYy.",
      ".yYYyyYYyyYYYYy.",
      ".yyYYyYYyYYYYyy.",
      "..yYYYyyyyYYYy..",
      "..yyYYYyyYYYyy..",
      "...yyYYYYYYyy...",
      "....yyyyyyyy....",
      "................"
    ],
    palette: { y: "#f2d67f", Y: "#d8bc5d" }
  },
  broth: {
    map: [
      "................",
      "................",
      ".....bbbbbb.....",
      "...bbBBBBBBbb...",
      "..bbBBBBBBBBbb..",
      ".bbBBBBBBBBBBbb.",
      ".bbBBBBBBBBBBbb.",
      "..bbBBBBBBBBbb..",
      "...bbBBBBBBbb...",
      ".....bbbbbb.....",
      "......ssss......",
      ".....ssssss.....",
      "....ssssssss....",
      "................",
      "................",
      "................"
    ],
    palette: { b: "#d8b078", B: "#b98d58", s: "#e8e8e8" }
  },
  egg: {
    map: [
      "................",
      "......wwww......",
      "....wwWWWWww....",
      "...wwWWWWWWww...",
      "..wwWWYYYYWWww..",
      "..wWWYYYYYYWWw..",
      ".wwWYYYYYYYYWww.",
      ".wWWYYYYYYYYWWw.",
      ".wWWYYYYYYYYWWw.",
      ".wwWYYYYYYYYWww.",
      "..wWWYYYYYYWWw..",
      "..wwWWYYYYWWww..",
      "...wwWWWWWWww...",
      "....wwWWWWww....",
      "......wwww......",
      "................"
    ],
    palette: { w: "#f7f2e7", W: "#e8dfd0", Y: "#f3c959" }
  }
};

const AJUMMA_COLORS = {
  outline: "#252632",
  hair: "#2f2d35",
  hairLight: "#4c4a56",
  skin: "#f2cfb2",
  skinShadow: "#dba889",
  cheek: "#e69d96",
  eye: "#1f1f25",
  blouse: "#486188",
  blouseShadow: "#374c6b",
  apron: "#f3f5fb",
  apronShadow: "#c9d4e8",
  skirt: "#334263",
  skirtShadow: "#25354f",
  shoe: "#1d2536",
  ladle: "#d7deef",
  ladleDark: "#3b4c6b"
};

function drawPanel(ctx, rect, fill = "#2a3658", border = "#f5f2d8") {
  ctx.fillStyle = fill;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
}

function drawCrispText(
  ctx,
  text,
  x,
  y,
  { size = 11, color = "#f8f8f8", outline = "#111826", align = "left" } = {}
) {
  ctx.font = `900 ${size}px "Trebuchet MS", "Verdana", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.lineWidth = Math.max(2, Math.floor(size * 0.25));
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawWrappedCrispText(
  ctx,
  text,
  x,
  y,
  {
    size = 9,
    color = "#f8f8f8",
    outline = "#111826",
    maxWidth = 120,
    lineHeight = 10,
    maxLines = 2
  } = {}
) {
  ctx.font = `900 ${size}px "Trebuchet MS", "Verdana", sans-serif`;
  const words = String(text).split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
    }
    current = word;
    if (lines.length >= maxLines - 1) {
      break;
    }
  }

  if (lines.length < maxLines && current) {
    lines.push(current);
  }

  for (let i = 0; i < lines.length; i += 1) {
    drawCrispText(ctx, lines[i], x, y + i * lineHeight, { size, color, outline });
  }
}

function drawSpriteFromMap(ctx, sprite, x, y, scale = 1) {
  for (let row = 0; row < sprite.map.length; row += 1) {
    const line = sprite.map[row];
    for (let col = 0; col < line.length; col += 1) {
      const code = line[col];
      if (code === ".") {
        continue;
      }
      const color = sprite.palette[code];
      if (!color) {
        continue;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

function drawIngredientSprite(ctx, ingredientId, x, y, scale = 1) {
  const sprite = INGREDIENT_SPRITES[ingredientId];
  if (sprite) {
    drawSpriteFromMap(ctx, sprite, x, y, scale);
    return;
  }
  const ingredient = INGREDIENT_BY_ID[ingredientId];
  if (!ingredient) {
    return;
  }
  ctx.fillStyle = ingredient.color;
  ctx.fillRect(x + 2 * scale, y + 2 * scale, 8 * scale, 8 * scale);
}

function drawBackground(ctx) {
  ctx.fillStyle = "#f5cf53";
  ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);

  for (let y = 0; y < INTERNAL_HEIGHT; y += 16) {
    for (let x = 0; x < INTERNAL_WIDTH; x += 16) {
      const dark = ((x + y) / 16) % 2 === 0;
      ctx.fillStyle = dark ? "#f3c440" : "#eeb738";
      ctx.fillRect(x, y, 16, 16);
    }
  }
}

function drawHud(ctx, state) {
  drawPanel(ctx, LAYOUT.hud, "#2b3d64");

  drawCrispText(ctx, `TIME ${formatTime(state.remainingTime)}s`, LAYOUT.hud.x + 10, LAYOUT.hud.y + 10, {
    size: 13,
    color: "#fff2b0"
  });
  drawCrispText(ctx, `COMBO x${state.combo}`, LAYOUT.hud.x + 180, LAYOUT.hud.y + 10, {
    size: 13,
    color: "#f0f4ff"
  });
  drawCrispText(ctx, `DISHES ${state.completedDishes}`, LAYOUT.hud.x + 340, LAYOUT.hud.y + 10, {
    size: 13,
    color: "#ffd89f"
  });

  const hpBarX = LAYOUT.hud.x + LAYOUT.hud.w - 150;
  const hpBarY = LAYOUT.hud.y + 8;
  const hpBarW = 134;
  const hpBarH = 24;
  const hpRatio = clamp(state.health / MAX_HEALTH, 0, 1);
  ctx.fillStyle = "#1a2238";
  ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
  ctx.fillStyle = hpRatio > 0.45 ? "#7de081" : hpRatio > 0.2 ? "#ffcb65" : "#ff7373";
  ctx.fillRect(hpBarX, hpBarY, Math.floor(hpBarW * hpRatio), hpBarH);
  ctx.strokeStyle = "#f5f2d8";
  ctx.strokeRect(hpBarX + 0.5, hpBarY + 0.5, hpBarW - 1, hpBarH - 1);
  drawCrispText(ctx, "HP", hpBarX + 4, hpBarY + 4, {
    size: 11,
    color: "#ffffff",
    outline: "#1a2238"
  });
}

function drawHintPanel(ctx, state) {
  const panel = LAYOUT.hintPanel;
  const innerX = panel.x + 10;
  const titleY = panel.y + 8;
  const timerW = panel.w - 20;

  drawPanel(ctx, panel, "#2b3a61");
  drawCrispText(ctx, "AJUMMA REQUEST", innerX, titleY, {
    size: 12,
    color: "#ffe9b0"
  });

  drawCrispText(ctx, `STAGE ${state.stage.number}`, innerX, titleY + 20, {
    size: 10,
    color: "#d9e6ff"
  });
  drawCrispText(ctx, state.stage.dishName, innerX, titleY + 36, {
    size: 14,
    color: "#ffffff"
  });

  const stepTotal = state.stage.steps.length;
  const stepCurrent = Math.min(stepTotal, state.stage.stepIndex + 1);
  drawCrispText(ctx, `PROGRESS ${stepCurrent} / ${stepTotal}`, innerX, titleY + 56, {
    size: 10,
    color: "#f4f8ff"
  });

  const currentHint =
    state.stage.hints[state.stage.stepIndex] || "Almost done! Final ingredient.";
  drawCrispText(ctx, "CURRENT HINT", innerX, titleY + 76, { size: 9, color: "#ffdea2" });
  drawWrappedCrispText(ctx, currentHint, innerX, titleY + 90, {
    size: 9,
    color: "#d8f1ff",
    maxWidth: panel.w - 20,
    lineHeight: 11,
    maxLines: 3
  });

  const stageRatio = clamp(state.stage.stageTimeLeft / Math.max(0.001, state.stage.stageTimeTotal), 0, 1);
  const stepRatio = clamp(state.stage.stepTimeLeft / Math.max(0.001, state.stage.stepTimeTotal), 0, 1);

  drawCrispText(ctx, "STAGE TIMER", innerX, panel.y + panel.h - 38, { size: 9, color: "#ffe9b0" });
  ctx.fillStyle = "#1a2440";
  ctx.fillRect(innerX, panel.y + panel.h - 26, timerW, 8);
  ctx.fillStyle = "#7bb8ff";
  ctx.fillRect(innerX, panel.y + panel.h - 26, Math.floor(timerW * stageRatio), 8);

  drawCrispText(ctx, "STEP TIMER", innerX, panel.y + panel.h - 16, { size: 9, color: "#ffd19f" });
  ctx.fillStyle = "#1a2440";
  ctx.fillRect(innerX, panel.y + panel.h - 4, timerW, 6);
  ctx.fillStyle = stepRatio > 0.4 ? "#8be88d" : "#ff8e7f";
  ctx.fillRect(innerX, panel.y + panel.h - 4, Math.floor(timerW * stepRatio), 6);
}

function drawAjumma(ctx, state) {
  const r = LAYOUT.ajumma;
  const bob = Math.sin(state.gameTime * 3.6) * 1.4;
  const wave = Math.sin(state.gameTime * 7.3) * 2.3;
  const px = 2;
  const x = Math.floor(r.x + 24);
  const y = Math.floor(r.y + 8 + bob);

  const block = (color, gx, gy, gw, gh) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + gx * px, y + gy * px, gw * px, gh * px);
  };

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(r.x + 26, r.y + r.h - 12, 88, 9);

  // Hair + bun
  block(AJUMMA_COLORS.outline, 12, 0, 18, 7);
  block(AJUMMA_COLORS.hair, 13, 1, 16, 5);
  block(AJUMMA_COLORS.outline, 8, 6, 28, 20);
  block(AJUMMA_COLORS.hair, 9, 7, 26, 18);
  block(AJUMMA_COLORS.hairLight, 11, 10, 22, 6);
  block(AJUMMA_COLORS.hairLight, 13, 16, 18, 3);

  // Face details
  block(AJUMMA_COLORS.skin, 12, 11, 20, 14);
  block(AJUMMA_COLORS.skinShadow, 12, 19, 20, 6);
  block(AJUMMA_COLORS.skinShadow, 14, 24, 16, 2);
  block(AJUMMA_COLORS.cheek, 14, 18, 3, 2);
  block(AJUMMA_COLORS.cheek, 27, 18, 3, 2);
  block(AJUMMA_COLORS.eye, 17, 16, 2, 2);
  block(AJUMMA_COLORS.eye, 25, 16, 2, 2);
  block(AJUMMA_COLORS.eye, 21, 21, 2, 1);

  // Neck + blouse
  block(AJUMMA_COLORS.skinShadow, 20, 26, 4, 2);
  block(AJUMMA_COLORS.outline, 8, 28, 30, 36);
  block(AJUMMA_COLORS.blouse, 9, 29, 28, 34);
  block(AJUMMA_COLORS.blouseShadow, 9, 44, 28, 8);
  block(AJUMMA_COLORS.blouseShadow, 9, 57, 28, 6);

  // Apron folds
  block(AJUMMA_COLORS.apron, 15, 34, 16, 26);
  block(AJUMMA_COLORS.apronShadow, 15, 47, 16, 7);
  block(AJUMMA_COLORS.apronShadow, 19, 34, 2, 26);
  block(AJUMMA_COLORS.apronShadow, 25, 34, 2, 26);
  block(AJUMMA_COLORS.apron, 12, 38, 3, 4);
  block(AJUMMA_COLORS.apron, 31, 38, 3, 4);

  // Skirt + shoes
  block(AJUMMA_COLORS.skirt, 9, 62, 28, 7);
  block(AJUMMA_COLORS.skirtShadow, 9, 66, 28, 3);
  block(AJUMMA_COLORS.shoe, 13, 69, 8, 3);
  block(AJUMMA_COLORS.shoe, 25, 69, 8, 3);

  // Left arm
  block(AJUMMA_COLORS.blouse, 6, 31, 4, 11);
  block(AJUMMA_COLORS.skin, 6, 41, 4, 8);
  block(AJUMMA_COLORS.skinShadow, 6, 46, 4, 3);

  // Right arm + ladle with animation
  const armShiftX = Math.floor(wave * 0.4);
  const armShiftY = Math.floor(wave * 0.8);
  block(AJUMMA_COLORS.blouse, 36 + armShiftX, 31 - armShiftY, 4, 10);
  block(AJUMMA_COLORS.skin, 36 + armShiftX, 41 - armShiftY, 4, 8);
  block(AJUMMA_COLORS.skinShadow, 36 + armShiftX, 46 - armShiftY, 4, 3);
  block(AJUMMA_COLORS.ladleDark, 40 + armShiftX, 27 - armShiftY, 2, 18);
  block(AJUMMA_COLORS.ladle, 39 + armShiftX, 22 - armShiftY, 4, 6);

  drawCrispText(ctx, "HURRY UP!", r.x + 20, r.y - 2, {
    size: 11,
    color: "#fff1b5"
  });
}

function drawKitchenPanel(ctx, state) {
  const panel = LAYOUT.kitchenPanel;
  drawPanel(ctx, panel, "#2b3a61");
  drawCrispText(ctx, "KITCHEN", panel.x + 10, panel.y + 8, {
    size: 12,
    color: "#f2f6ff"
  });

  ctx.fillStyle = "#34496f";
  ctx.fillRect(panel.x + 10, panel.y + panel.h - 42, panel.w - 20, 40);
  ctx.fillStyle = "#20314f";
  ctx.fillRect(panel.x + 10, panel.y + panel.h - 10, panel.w - 20, 8);

  const pot = LAYOUT.potSprite;
  let potColor = "#77839d";
  if (state.potState === "good") {
    potColor = "#7ddf83";
  } else if (state.potState === "miss") {
    potColor = "#d7726e";
  }

  if (state.potFlashTime > 0 && state.potState === "good") {
    potColor = "#c6ff8a";
  }
  if (state.potFlashTime > 0 && state.potState === "miss") {
    potColor = "#ff9a8f";
  }

  ctx.fillStyle = "#1e2635";
  ctx.fillRect(pot.x - 12, pot.y + 20, 9, 16);
  ctx.fillRect(pot.x + pot.w + 3, pot.y + 20, 9, 16);
  ctx.fillStyle = "#f5f4ef";
  ctx.fillRect(pot.x + 8, pot.y + 5, pot.w - 16, 10);
  ctx.fillStyle = potColor;
  ctx.fillRect(pot.x, pot.y + 14, pot.w, pot.h - 14);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(pot.x + 10, pot.y + 23, pot.w - 24, 14);

  drawAjumma(ctx, state);
}

function drawIngredients(ctx, state) {
  drawPanel(ctx, LAYOUT.ingredientsPanel, "#2b3a61");
  drawCrispText(ctx, "DRAG THE RIGHT INGREDIENT TO THE POT", 20, LAYOUT.ingredientsPanel.y + 8, {
    size: 11,
    color: "#f7f4d5"
  });

  for (let i = 0; i < INGREDIENTS.length; i += 1) {
    const ingredient = INGREDIENTS[i];
    const slot = getIngredientSlotRect(i);
    const isDraggingThis = state.drag.active && state.drag.sourceIndex === i;
    drawPanel(ctx, slot, isDraggingThis ? "#30456d" : "#3c5688", "#d5ddf4");
    drawIngredientSprite(ctx, ingredient.id, slot.x + 18, slot.y + 6, 2);
    drawCrispText(ctx, ingredient.name.toUpperCase().slice(0, 9), slot.x + 6, slot.y + 38, {
      size: 8,
      color: "#ecf1ff",
      outline: "#1a2742"
    });
  }
}

function drawPopEffects(ctx, state) {
  for (const pop of state.popEffects) {
    const t = pop.life / pop.maxLife;
    const size = Math.floor((1 - t) * 22);
    ctx.strokeStyle = pop.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(pop.x - size / 2, pop.y - size / 2, size, size);
  }
}

function drawFloatingTexts(ctx, state) {
  for (const item of state.floatingTexts) {
    const alpha = clamp(item.life / item.maxLife, 0, 1);
    ctx.globalAlpha = alpha;
    drawCrispText(ctx, item.text, item.x, item.y, {
      size: 12,
      color: item.color,
      outline: "#120e1a"
    });
  }
  ctx.globalAlpha = 1;
}

function drawDrag(ctx, state) {
  if (!state.drag.active || !state.drag.ingredientId) {
    return;
  }

  ctx.fillStyle = "rgba(12, 18, 28, 0.82)";
  ctx.fillRect(state.drag.x - 20, state.drag.y - 20, 40, 40);
  drawIngredientSprite(ctx, state.drag.ingredientId, state.drag.x - 16, state.drag.y - 16, 2);
}

function drawStartButton(ctx, label) {
  const rect = getStartButtonRect();
  drawPanel(ctx, rect, "#f7b84b", "#fff2d8");
  drawCrispText(ctx, label, rect.x + rect.w / 2, rect.y + 12, {
    size: 16,
    color: "#1c2233",
    outline: "#ffeac2",
    align: "center"
  });
}

function drawMenuOverlay(ctx) {
  ctx.fillStyle = "rgba(8, 12, 22, 0.7)";
  ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);

  drawPanel(ctx, { x: 84, y: 34, w: 472, h: 230 }, "#27395f", "#f5f2d8");
  drawCrispText(ctx, "HELP AJUMMA", 320, 48, {
    size: 28,
    color: "#ffe6ab",
    align: "center"
  });

  drawCrispText(ctx, "HOW TO PLAY", 116, 92, {
    size: 16,
    color: "#9fe6ff"
  });
  drawCrispText(ctx, "1) Follow the hint and drag the matching ingredient.", 116, 122, { size: 11 });
  drawCrispText(ctx, "2) Beat the step timer or HP will drop.", 116, 142, { size: 11 });
  drawCrispText(ctx, "3) Wrong ingredient also costs HP.", 116, 162, { size: 11 });
  drawCrispText(ctx, "4) Clear as many dishes as possible in one shift.", 116, 182, { size: 11 });

  drawStartButton(ctx, "START");
}

function drawResultOverlay(ctx, state) {
  ctx.fillStyle = "rgba(8, 12, 22, 0.76)";
  ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);

  drawPanel(ctx, { x: 118, y: 64, w: 404, h: 206 }, "#27395f", "#f5f2d8");
  drawCrispText(ctx, "SHOP CLOSED!", 320, 84, {
    size: 24,
    color: "#ffe6ab",
    align: "center"
  });
  drawCrispText(ctx, `DISHES COMPLETED ${state.completedDishes}`, 320, 132, {
    size: 16,
    color: "#f4f8ff",
    align: "center"
  });
  drawCrispText(ctx, `BEST COMBO x${state.bestCombo}`, 320, 160, {
    size: 16,
    color: "#ffd7a2",
    align: "center"
  });
  drawStartButton(ctx, "PLAY AGAIN");
}

export function renderGame(ctx, state) {
  const shakeStrength = state.shakeTime > 0 ? Math.min(1.2, state.shakeTime * 18) : 0;
  const shakeX = shakeStrength > 0 ? Math.round(Math.sin(state.gameTime * 48) * shakeStrength) : 0;
  const shakeY =
    shakeStrength > 0 ? Math.round(Math.cos(state.gameTime * 30) * shakeStrength * 0.5) : 0;

  ctx.clearRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawBackground(ctx);
  drawHud(ctx, state);
  drawHintPanel(ctx, state);
  drawKitchenPanel(ctx, state);
  drawIngredients(ctx, state);
  drawPopEffects(ctx, state);
  drawFloatingTexts(ctx, state);
  drawDrag(ctx, state);

  if (state.gameMode === "menu") {
    drawMenuOverlay(ctx);
  } else if (state.gameMode === "result") {
    drawResultOverlay(ctx, state);
  }

  ctx.restore();
}

export function getPotScreenCenter() {
  return getPotCenter();
}
