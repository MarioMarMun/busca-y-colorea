import "@fontsource/lilita-one/latin-400.css";
import "@fontsource/fredoka/latin-500.css";
import "@fontsource/fredoka/latin-600.css";
import "./style.css";
import { createGame } from "./game.js";
import { defaultLevelId, homeSeed, levels } from "./levels.js";

const level = levels.find((item) => item.id === defaultLevelId) ?? levels[0];

createGame(document.querySelector("#app"), {
  level,
  homeSeed,
});
