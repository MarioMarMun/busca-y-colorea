/**
 * Interruptores compartidos: música, modo de dibujo y tipo de rotulador.
 * El volumen lo pone la pantalla que abre los ajustes.
 */

import { BRUSHES } from "./brush.js";

export function mountSettingControls(container, { onChange, onLocked, onTutorial, onDevToggle }) {
  const switches = [];
  for (const option of [
    { key: "music", label: "Música" },
    { key: "sounds", label: "Sonidos" },
    { key: "vibrate", label: "Vibración" },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "setting-row";
    button.dataset.setting = option.key;
    button.setAttribute("role", "switch");
    const name = document.createElement("span");
    name.textContent = option.label;
    const knob = document.createElement("span");
    knob.className = "switch-ui";
    knob.setAttribute("aria-hidden", "true");
    button.append(name, knob);
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-checked") === "true";
      onChange({ [option.key]: !on });
    });
    container.append(button);
    switches.push(button);
  }

  const modeLabel = document.createElement("p");
  modeLabel.className = "setting-label";
  modeLabel.textContent = "Dibujo";
  container.append(modeLabel);

  const modes = document.createElement("div");
  modes.className = "modes";
  modes.setAttribute("role", "radiogroup");
  modes.setAttribute("aria-label", "Modo de dibujo");
  const modeButtons = [];
  for (const option of [
    { id: "dentro", label: "Dentro" },
    { id: "final", label: "Al final" },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.dataset.mode = option.id;
    button.textContent = option.label;
    button.setAttribute("role", "radio");
    button.addEventListener("click", () => onChange({ drawMode: option.id }));
    modes.append(button);
    modeButtons.push(button);
  }
  container.append(modes);

  const brushLabel = document.createElement("p");
  brushLabel.className = "setting-label";
  brushLabel.textContent = "Rotulador";
  container.append(brushLabel);

  const brushes = document.createElement("div");
  brushes.className = "modes brush-picks";
  brushes.setAttribute("role", "radiogroup");
  brushes.setAttribute("aria-label", "Tipo de rotulador");
  const brushButtons = [];
  for (const brush of BRUSHES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.dataset.brush = brush.id;
    button.textContent = brush.name;
    button.setAttribute("role", "radio");
    button.addEventListener("click", () => {
      if (button.dataset.locked === "true") {
        onLocked?.(button.dataset.lock || "Todavía está cerrado.");
        return;
      }
      onChange({ brush: brush.id });
    });
    brushes.append(button);
    brushButtons.push(button);
  }
  container.append(brushes);

  if (typeof onTutorial === "function") {
    const replay = document.createElement("button");
    replay.type = "button";
    replay.className = "setting-replay";
    replay.textContent = "Ver el tutorial";
    replay.addEventListener("click", () => onTutorial());
    container.append(replay);
  }

  const devLabel = document.createElement("p");
  devLabel.className = "setting-label";
  devLabel.textContent = "Modo desarrollador";
  const devButton = document.createElement("button");
  devButton.type = "button";
  devButton.className = "setting-row";
  devButton.dataset.setting = "devMode";
  devButton.setAttribute("role", "switch");
  const devName = document.createElement("span");
  devName.textContent = "Activar";
  const devKnob = document.createElement("span");
  devKnob.className = "switch-ui";
  devKnob.setAttribute("aria-hidden", "true");
  devButton.append(devName, devKnob);
  const devBox = document.createElement("div");
  devBox.className = "dev-box";
  devBox.hidden = true;

  const trialLabel = document.createElement("p");
  trialLabel.className = "setting-label";
  trialLabel.textContent = "Pruebas";
  const debugButton = document.createElement("button");
  debugButton.type = "button";
  debugButton.className = "setting-row";
  debugButton.dataset.setting = "debugGrid";
  debugButton.setAttribute("role", "switch");
  const debugName = document.createElement("span");
  debugName.textContent = "Tamaños de la sopa";
  const debugKnob = document.createElement("span");
  debugKnob.className = "switch-ui";
  debugKnob.setAttribute("aria-hidden", "true");
  debugButton.append(debugName, debugKnob);
  debugButton.addEventListener("click", () => {
    const on = debugButton.getAttribute("aria-checked") === "true";
    onChange({ debugGrid: !on });
  });
  const trialNote = document.createElement("p");
  trialNote.className = "hint";
  trialNote.textContent = "Cada nivel ya trae su tamaño. Esto solo sirve para probar.";
  const build = document.createElement("p");
  build.className = "dev-build";
  const buildId = typeof __BUILD_ID__ === "string" ? __BUILD_ID__ : "";
  build.textContent = buildId ? `Versión ${buildId.slice(0, 7)}` : "Versión local";
  devBox.append(trialLabel, debugButton, trialNote, build);
  switches.push(debugButton);

  devButton.addEventListener("click", () => {
    const on = devButton.getAttribute("aria-checked") === "true";
    onDevToggle?.(!on);
  });
  container.append(devLabel, devButton, devBox);

  function sync(settings, openBrushes = BRUSHES.map((brush) => brush.id), notes = {}, extras = {}) {
    for (const button of switches) {
      const on = Boolean(settings[button.dataset.setting]);
      button.setAttribute("aria-checked", on ? "true" : "false");
    }
    for (const button of modeButtons) {
      const on = button.dataset.mode === settings.drawMode;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
    for (const button of brushButtons) {
      const open = openBrushes.includes(button.dataset.brush);
      const on = open && button.dataset.brush === settings.brush;
      button.dataset.locked = open ? "false" : "true";
      button.dataset.lock = notes[button.dataset.brush] || "";
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
      button.classList.toggle("is-locked", !open);
    }
    const dev = Boolean(extras.devMode);
    devButton.setAttribute("aria-checked", dev ? "true" : "false");
    devBox.hidden = !dev;
  }

  return { sync, devBox };
}
