export const INGREDIENTS = [
  { id: "rice_cake", name: "Rice Cake", color: "#f0ede2" },
  { id: "gochujang", name: "Gochujang", color: "#cf3f36" },
  { id: "fishcake", name: "Fish Cake", color: "#e2b282" },
  { id: "scallion", name: "Scallion", color: "#74bb62" },
  { id: "cabbage", name: "Cabbage", color: "#9fcb79" },
  { id: "noodle", name: "Noodle", color: "#f1d87b" },
  { id: "broth", name: "Broth", color: "#c8a068" },
  { id: "egg", name: "Egg", color: "#f0e4c2" }
];

export const DISH_STAGES = [
  {
    id: "tteokbokki",
    name: "Tteokbokki",
    baseStageTime: 22,
    baseStepTime: 4.6,
    steps: ["rice_cake", "gochujang", "broth", "fishcake", "scallion"],
    hints: [
      "Start with the soft white rice cakes!",
      "Add the red chili paste now!",
      "Pour in the broth base!",
      "Drop in the fish cakes!",
      "Finish with fresh scallion!"
    ]
  },
  {
    id: "rabokki",
    name: "Rabokki",
    baseStageTime: 24,
    baseStepTime: 4.2,
    steps: ["broth", "rice_cake", "gochujang", "fishcake", "noodle", "scallion"],
    hints: [
      "Start with broth first!",
      "Add the rice cakes!",
      "Mix in chili paste!",
      "Drop in fish cakes!",
      "Add the noodle now!",
      "Scallion to finish!"
    ]
  },
  {
    id: "eomuk_tang",
    name: "Fish Cake Soup",
    baseStageTime: 20,
    baseStepTime: 3.8,
    steps: ["broth", "fishcake", "cabbage", "scallion", "egg"],
    hints: [
      "Hot broth goes in first!",
      "Add the fish cakes!",
      "Cabbage in now!",
      "Boost flavor with scallion!",
      "Finish with egg!"
    ]
  }
];

export const INGREDIENT_BY_ID = Object.fromEntries(
  INGREDIENTS.map((ingredient) => [ingredient.id, ingredient])
);

export const STAGE_BY_ID = Object.fromEntries(
  DISH_STAGES.map((stage) => [stage.id, stage])
);
