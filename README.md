# Ajumma Kitchen Rush (MVP)

Browser-based arcade cooking game.  
Concept: Help Ajumma by following hint text and dragging the right ingredients fast.

## Run

Open `index.html` in a browser, or serve the folder with any static server.

## Controls

- Click `START` on the title screen
- Drag ingredients from the bottom bar into the pot
- No order queue: follow only the left-side hint panel text

## Extend Stage Data (No Code Changes)

Edit `DISH_STAGES` in [`src/data.js`](./src/data.js).

- `name`: dish name
- `baseStageTime`: stage-wide time limit
- `baseStepTime`: per-step time limit
- `steps`: required ingredient order
- `hints`: step-by-step hint text
