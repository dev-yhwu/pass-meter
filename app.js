"use strict";

const input = document.getElementById("pw");
const bar = document.getElementById("bar");
const verdict = document.getElementById("verdict");
const detail = document.getElementById("detail");
const tipsList = document.getElementById("tips");
const toggle = document.getElementById("toggle");

const COLOURS = {
  "Very weak": "#d32f3d",
  "Weak": "#e07b24",
  "Okay": "#d9a514",
  "Strong": "#2e9e5b",
  "Very strong": "#0e7a6b",
};

function render() {
  const pw = input.value;
  if (!pw) {
    bar.style.width = "0";
    verdict.textContent = "Start typing.";
    detail.textContent = "";
    tipsList.innerHTML = "";
    return;
  }
  const r = assess(pw);
  bar.style.width = Math.min(100, (r.bits / 100) * 100) + "%";
  bar.style.background = COLOURS[r.label];
  verdict.textContent = r.label;
  verdict.style.color = COLOURS[r.label];
  detail.textContent =
    `~${r.bits} bits of entropy · a fast offline attack would take ${r.crackTime} on average.`;
  tipsList.innerHTML = "";
  for (const tip of r.tips) {
    const li = document.createElement("li");
    li.textContent = tip;
    tipsList.appendChild(li);
  }
}

input.addEventListener("input", render);
toggle.addEventListener("click", () => {
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  toggle.textContent = show ? "Hide" : "Show";
  toggle.setAttribute("aria-pressed", String(show));
  input.focus();
});
