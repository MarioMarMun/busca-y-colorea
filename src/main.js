import "@fontsource/lilita-one/latin-400.css";
import "@fontsource/fredoka/latin-500.css";
import "@fontsource/fredoka/latin-600.css";
import "./style.css";
import { createGame } from "./game.js";
import { grids, homeSeed, words } from "./levels.js";

createGame(document.querySelector("#app"), {
  words,
  grids,
  homeSeed,
});
