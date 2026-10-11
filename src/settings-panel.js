/**
 * Interruptores compartidos: música, modo de dibujo y tipo de rotulador.
 * El volumen lo pone la pantalla que abre los ajustes.
 */

import { BRUSHES } from "./brush.js";

export function mountSettingControls(container, { onChange, onLocked }) {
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

  function choiceRow(label, aria, options, key) {
    const title = document.createElement("p");
    title.className = "setting-label";
    title.textContent = label;
    container.append(title);
    const group = document.createElement("div");
    group.className = "modes";
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-label", aria);
    const buttons = [];
    for (const option of options) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mode-chip";
      button.dataset[key] = option.id;
      button.textContent = option.label;
      button.setAttribute("role", "radio");
      button.addEventListener("click", () => onChange({ [key]: option.id }));
      group.append(button);
      buttons.push(button);
    }
    container.append(group);
    return buttons;
  }

  const themeButtons = choiceRow("Tema", "Tema de color", [
    { id: "auto", label: "Auto" },
    { id: "claro", label: "Claro" },
    { id: "oscuro", label: "Oscuro" },
  ], "theme");

  const textButtons = choiceRow("Texto", "Tamaño del texto", [
    { id: "pequeno", label: "Pequeño" },
    { id: "normal", label: "Normal" },
    { id: "grande", label: "Grande" },
  ], "textSize");

  function sync(settings, openBrushes = BRUSHES.map((brush) => brush.id), notes = {}) {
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
    for (const button of themeButtons) {
      const on = button.dataset.theme === settings.theme;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
    for (const button of textButtons) {
      const on = button.dataset.textSize === settings.textSize;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
  }

  return { sync };
}
