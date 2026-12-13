/**
 * Interruptores compartidos: música, modo de dibujo y tipo de rotulador.
 * El volumen lo pone la pantalla que abre los ajustes.
 */

import { BRUSHES } from "./brush.js";
import { language, t } from "./i18n.js";

export function mountSettingControls(container, { onChange, onLocked, onTutorial, onDevToggle }) {
  const switches = [];
  const langLabel = document.createElement("p");
  langLabel.className = "setting-label";
  langLabel.dataset.i18n = "settings.language";
  langLabel.textContent = t("settings.language");
  const langRow = document.createElement("div");
  langRow.className = "modes";
  langRow.setAttribute("role", "radiogroup");
  const langButtons = [];
  for (const option of [
    { id: "es", label: t("settings.spanish") },
    { id: "en", label: t("settings.english") },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.dataset.lang = option.id;
    button.textContent = option.label;
    button.setAttribute("role", "radio");
    button.addEventListener("click", () => onChange({ language: option.id }));
    langRow.append(button);
    langButtons.push(button);
  }
  container.append(langLabel, langRow);

  for (const option of [
    { key: "music", i18n: "settings.music", label: t("settings.music") },
    { key: "sounds", i18n: "settings.sounds", label: t("settings.sounds") },
    { key: "vibrate", i18n: "settings.vibrate", label: t("settings.vibrate") },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "setting-row";
    button.dataset.setting = option.key;
    if (option.i18n) button.dataset.i18n = option.i18n;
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
  modeLabel.dataset.i18n = "settings.draw";
  modeLabel.textContent = t("settings.draw");
  container.append(modeLabel);

  const modes = document.createElement("div");
  modes.className = "modes";
  modes.setAttribute("role", "radiogroup");
  modes.setAttribute("aria-label", t("settings.drawMode"));
  const modeButtons = [];
  for (const option of [
    { id: "dentro", label: t("settings.inside") },
    { id: "final", label: t("settings.end") },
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
  brushLabel.dataset.i18n = "settings.brush";
  brushLabel.textContent = t("settings.brush");
  container.append(brushLabel);

  const brushes = document.createElement("div");
  brushes.className = "modes brush-picks";
  brushes.setAttribute("role", "radiogroup");
  brushes.setAttribute("aria-label", t("settings.brushType"));
  const brushButtons = [];
  for (const brush of BRUSHES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.dataset.brush = brush.id;
    const brushName = t(`brush.${brush.id}`);
    button.textContent = brushName.startsWith("brush.") ? brush.name : brushName;
    button.setAttribute("role", "radio");
    button.addEventListener("click", () => {
      if (button.dataset.locked === "true") {
        onLocked?.(button.dataset.lock || t("game.closed"));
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
    replay.textContent = language() === "en" ? t("settings.tutorial") : "Ver el tutorial";
    replay.addEventListener("click", () => onTutorial());
    container.append(replay);
  }

  const devLabel = document.createElement("p");
  devLabel.className = "setting-label";
  devLabel.dataset.i18n = "settings.dev";
  devLabel.textContent = t("settings.dev");
  const devButton = document.createElement("button");
  devButton.type = "button";
  devButton.className = "setting-row";
  devButton.dataset.setting = "devMode";
  devButton.setAttribute("role", "switch");
  const devName = document.createElement("span");
  devName.textContent = t("settings.devOn");
  const devKnob = document.createElement("span");
  devKnob.className = "switch-ui";
  devKnob.setAttribute("aria-hidden", "true");
  devButton.append(devName, devKnob);
  const devBox = document.createElement("div");
  devBox.className = "dev-box";
  devBox.hidden = true;

  const trialLabel = document.createElement("p");
  trialLabel.className = "setting-label";
  trialLabel.dataset.i18n = "settings.trials";
  trialLabel.textContent = t("settings.trials");
  const debugButton = document.createElement("button");
  debugButton.type = "button";
  debugButton.className = "setting-row";
  debugButton.dataset.setting = "debugGrid";
  debugButton.setAttribute("role", "switch");
  const debugName = document.createElement("span");
  debugName.textContent = t("settings.sizes");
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
  trialNote.textContent = t("settings.trialNote");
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
    for (const button of langButtons) {
      const on = button.dataset.lang === language();
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
    for (const node of container.querySelectorAll("[data-i18n]")) {
      if (node.dataset.setting) continue;
      node.textContent = t(node.dataset.i18n);
    }
    for (const button of switches) {
      if (!button.dataset.i18n) continue;
      const name = button.querySelector("span");
      if (name) name.textContent = t(button.dataset.i18n);
    }
  }

  return { sync, devBox };
}
