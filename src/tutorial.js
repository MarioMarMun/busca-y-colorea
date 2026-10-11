/**
 * La primera página. Una sola palabra corta, para poder pintarla
 * enseguida. La mascota habla con frases cortas, no con un manual.
 */

export const TUTORIAL = {
  word: "SOL",
  rows: 5,
  cols: 5,
  count: 1,
  seed: 11,
};

const LINES = {
  start: "Pinta dentro de las letras de SOL.",
  letter: "Esa ya cuenta. Sigue con las otras.",
  hint: "La que brilla es la primera que falta.",
  word: "¡Palabra lista! La raya la une.",
  done: "¡Mira, el dibujo cobra vida!",
};

export function coachCopy(step, kind = "free") {
  if (kind === "tutorial") return LINES[step] || LINES.start;
  if (step === "hint") return LINES.hint;
  if (step === "word") return "¡Palabra encontrada!";
  if (step === "done") return LINES.done;
  return "";
}

export function poseForStep(step) {
  if (step === "done" || step === "word") return "celebrate";
  if (step === "hint") return "hint";
  if (step === "letter") return "think";
  return "wave";
}
