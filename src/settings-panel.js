/**
 * Ajustes agrupados. El modo desarrollador no se enseña
 * si nadie lo ha abierto (gesto escondido o ?dev=1).
 */

import { BRUSHES } from "./brush.js";
import { t } from "./i18n.js";

function section(title) {
  const block = document.createElement("section");
  block.className = "set-section";
  const head = document.createElement("h3");
  head.textContent = title;
  block.append(head);
  return block;
}

function toggle(key, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "setting-row";
  button.dataset.setting = key;
  button.setAttribute("role", "switch");
  button.setAttribute("aria-label", label);
  const name = document.createElement("span");
  name.textContent = label;
  const knob = document.createElement("span");
  knob.className = "switch-ui";
  knob.setAttribute("aria-hidden", "true");
  button.append(name, knob);
  return button;
}

export function mountSettingControls(container, { onChange, onLocked, onTutorial, onDevToggle, devVisible = false }) {
  const switches = [];
  container.replaceChildren();

  const sound = section(t("settings.section.sound"));
  for (const option of [
    { key: "music", label: t("settings.music") },
    { key: "sounds", label: t("settings.sounds") },
    { key: "vibrate", label: t("settings.vibrate") },
  ]) {
    const button = toggle(option.key, option.label);
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-checked") === "true";
      onChange({ [option.key]: !on });
    });
    sound.append(button);
    switches.push(button);
  }
  container.append(sound);

  const remind = section(t("settings.section.remind"));
  const reminder = toggle("reminder", t("settings.reminder"));
  reminder.addEventListener("click", () => {
    const on = reminder.getAttribute("aria-checked") === "true";
    onChange({ reminder: !on });
  });
  switches.push(reminder);
  const hours = document.createElement("div");
  hours.className = "hour-row";
  hours.setAttribute("role", "radiogroup");
  hours.setAttribute("aria-label", t("settings.hour"));
  const hourButtons = [];
  for (let hour = 8; hour <= 21; hour += 1) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "hour-chip";
    chip.dataset.hour = String(hour);
    chip.textContent = `${hour}:00`;
    chip.setAttribute("role", "radio");
    chip.setAttribute("aria-label", `${t("settings.hour")} ${hour}:00`);
    chip.addEventListener("click", () => onChange({ reminderHour: hour }));
    hours.append(chip);
    hourButtons.push(chip);
  }
  remind.append(reminder, hours);
  container.append(remind);

  const play = section(t("settings.section.play"));
  const modeLabel = document.createElement("p");
  modeLabel.className = "setting-label";
  modeLabel.textContent = t("settings.draw");
  const modes = document.createElement("div");
  modes.className = "modes";
  modes.setAttribute("role", "radiogroup");
  modes.setAttribute("aria-label", t("settings.draw"));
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
    button.setAttribute("aria-label", option.label);
    button.addEventListener("click", () => onChange({ drawMode: option.id }));
    modes.append(button);
    modeButtons.push(button);
  }
  const brushLabel = document.createElement("p");
  brushLabel.className = "setting-label";
  brushLabel.textContent = t("settings.brush");
  const brushes = document.createElement("div");
  brushes.className = "modes brush-picks";
  brushes.setAttribute("role", "radiogroup");
  brushes.setAttribute("aria-label", t("settings.brush"));
  const brushButtons = [];
  for (const brush of BRUSHES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.dataset.brush = brush.id;
    button.textContent = brush.name;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-label", brush.name);
    button.addEventListener("click", () => {
      if (button.dataset.locked === "true") {
        onLocked?.(button.dataset.lock || t("shop.short", { n: 1 }));
        return;
      }
      onChange({ brush: brush.id });
    });
    brushes.append(button);
    brushButtons.push(button);
  }
  play.append(modeLabel, modes, brushLabel, brushes);
  container.append(play);

  const access = section(t("settings.section.access"));
  for (const option of [
    { key: "largeType", label: t("settings.large") },
    { key: "dyslexia", label: t("settings.dyslexia") },
    { key: "contrast", label: t("settings.contrast") },
    { key: "reduceMotion", label: t("settings.motion") },
  ]) {
    const button = toggle(option.key, option.label);
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-checked") === "true";
      onChange({ [option.key]: !on });
    });
    access.append(button);
    switches.push(button);
  }
  container.append(access);

  const lang = section(t("settings.section.language"));
  const langRow = document.createElement("div");
  langRow.className = "modes";
  langRow.setAttribute("role", "radiogroup");
  langRow.setAttribute("aria-label", t("settings.language"));
  const langButtons = [];
  for (const option of [
    { id: "auto", label: t("settings.auto") },
    { id: "es", label: t("settings.spanish") },
    { id: "en", label: t("settings.english") },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.dataset.lang = option.id;
    button.textContent = option.label;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-label", option.label);
    button.addEventListener("click", () => onChange({ language: option.id }));
    langRow.append(button);
    langButtons.push(button);
  }
  lang.append(langRow);
  container.append(lang);

  if (typeof onTutorial === "function") {
    const replay = document.createElement("button");
    replay.type = "button";
    replay.className = "setting-replay";
    replay.textContent = t("settings.tutorial") === "Ver el tutorial" ? "Ver el tutorial" : t("settings.tutorial");
    replay.setAttribute("aria-label", replay.textContent);
    replay.addEventListener("click", () => onTutorial());
    container.append(replay);
  }

  const devLabel = document.createElement("p");
  devLabel.className = "setting-label";
  devLabel.textContent = "Modo desarrollador";
  const devButton = toggle("devMode", "Activar");
  const devBox = document.createElement("div");
  devBox.className = "dev-box";
  devBox.hidden = true;
  const trialLabel = document.createElement("p");
  trialLabel.className = "setting-label";
  trialLabel.textContent = "Pruebas";
  const debugButton = toggle("debugGrid", "Tamaños de la sopa");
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
  const devWrap = document.createElement("section");
  devWrap.className = "set-section set-dev";
  devWrap.hidden = !devVisible;
  devWrap.append(devLabel, devButton, devBox);
  container.append(devWrap);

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
    for (const button of hourButtons) {
      const on = Number(button.dataset.hour) === Number(settings.reminderHour ?? 18);
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
    for (const button of langButtons) {
      const on = button.dataset.lang === (settings.language || "auto");
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
    const dev = Boolean(extras.devMode);
    devButton.setAttribute("aria-checked", dev ? "true" : "false");
    devBox.hidden = !dev;
    devWrap.hidden = !(extras.devVisible || devVisible || dev);
  }

  return { sync, devBox };
}
