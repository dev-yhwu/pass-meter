// pass-meter core: password strength estimation.
// Pure functions, no DOM, no network. Works in the browser and in Node tests.
// The password never leaves the page — everything here is local arithmetic.

"use strict";

const COMMON = new Set([
  "password", "123456", "12345678", "123456789", "12345", "123123", "111111",
  "qwerty", "abc123", "password1", "iloveyou", "admin", "letmein", "welcome",
  "monkey", "dragon", "football", "sunshine", "master", "shadow", "superman",
  "trustno1", "starwars", "whatever", "freedom", "hello123", "nepal123",
  "kathmandu", "pokhara", "biratnagar", "itahari",
]);

const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

// Attackers try leetspeak variants of common passwords first too:
// p@ssw0rd, 1l0vey0u, k@thm@ndu. Undo the usual substitutions (and strip
// a trailing digit/symbol tail) before checking the common list.
const LEET = { "@": "a", "4": "a", "8": "b", "3": "e", "6": "g", "1": "i", "!": "i", "0": "o", "$": "s", "5": "s", "7": "t", "2": "z" };

function deleet(pw) {
  return pw.toLowerCase().replace(/[@48361!0$572]/g, (c) => LEET[c]);
}

function isCommon(pw) {
  const lower = pw.toLowerCase();
  if (COMMON.has(lower)) return true;
  if (COMMON.has(deleet(pw))) return true;
  // Common word + a digit/symbol tail attackers brute-force instantly,
  // with or without leetspeak in the word itself (k@thm@ndu123).
  const stripped = lower.replace(/[\d!@#$%^&*._-]+$/, "");
  return stripped.length >= 4 &&
    (COMMON.has(stripped) || COMMON.has(deleet(stripped)));
}

function charPool(pw) {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  return pool;
}

// Rough entropy in bits, with penalties for the patterns attackers try first.
function entropyBits(pw) {
  if (!pw) return 0;
  const pool = charPool(pw);
  let bits = pw.length * Math.log2(pool);

  const lower = pw.toLowerCase();
  if (isCommon(pw)) return Math.min(bits, 8);

  // Repeated characters / repeated blocks carry little extra entropy.
  const unique = new Set(pw).size;
  if (unique <= 3 && pw.length > 4) bits *= 0.45;
  else if (unique < pw.length / 2) bits *= 0.75;

  // Keyboard / alphabet sequences: each run of 4+ costs bits.
  for (const seq of SEQUENCES) {
    for (let i = 0; i + 4 <= seq.length; i++) {
      if (lower.includes(seq.slice(i, i + 4))) { bits -= 6; break; }
    }
    const reversed = seq.split("").reverse().join("");
    for (let i = 0; i + 4 <= reversed.length; i++) {
      if (lower.includes(reversed.slice(i, i + 4))) { bits -= 6; break; }
    }
  }

  // A year at the end is one of the first things guessed.
  if (/(19|20)\d\d$/.test(pw)) bits -= 8;

  // Capitalised word + digits (+ optional symbol) is the single most
  // common password shape — dictionary attack territory, not random.
  if (/^[A-Z][a-z]+\d{1,4}[!@#$]?$/.test(pw)) bits -= 18;

  return Math.max(0, Math.round(bits));
}

function label(bits) {
  if (bits < 28) return "Very weak";
  if (bits < 40) return "Weak";
  if (bits < 60) return "Okay";
  if (bits < 80) return "Strong";
  return "Very strong";
}

// Assume a fast offline attack at 10^10 guesses/second (modern GPU rig,
// weak hash). Returns a human string; this is an order-of-magnitude guide.
function crackTime(bits) {
  if (bits <= 0) return "instantly";
  const seconds = Math.pow(2, bits - 1) / 1e10;
  if (seconds < 1) return "instantly";
  if (seconds < 60) return "under a minute";
  const units = [
    ["year", 365.25 * 24 * 3600],
    ["month", 30.44 * 24 * 3600],
    ["day", 24 * 3600],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [name, size] of units) {
    const n = seconds / size;
    if (n >= 1) {
      if (n > 1e12) return "longer than the age of the universe";
      const rounded = n >= 100 ? Math.round(n).toLocaleString("en-US") : Math.round(n * 10) / 10;
      return `about ${rounded} ${name}${rounded === 1 ? "" : "s"}`;
    }
  }
  return "under a minute";
}

function tips(pw) {
  const out = [];
  if (!pw) return out;
  const lower = pw.toLowerCase();
  if (COMMON.has(lower)) out.push("This is on every attacker's common-password list. Change it.");
  else if (isCommon(pw)) out.push("Swapping letters for symbols or adding digits (p@ssw0rd, kathmandu123) doesn't fool attackers — this is still a common password underneath.");
  if (pw.length < 12) out.push("Length beats cleverness — aim for 12+ characters, or a 4-word passphrase.");
  if (!/[^a-zA-Z0-9]/.test(pw)) out.push("Add a symbol or a space between words.");
  if (/^[A-Z][a-z]+\d{1,4}[!@#$]?$/.test(pw)) out.push("Capitalised word + digits is the most-guessed shape there is.");
  if (/(19|20)\d\d$/.test(pw)) out.push("Drop the year at the end — it's guessed early.");
  if (new Set(pw).size <= 3 && pw.length > 4) out.push("Repeating a few characters adds almost no strength.");
  if (out.length === 0) out.push("Good shape. Use a different one for every account, ideally from a password manager.");
  return out;
}

function assess(pw) {
  const bits = entropyBits(pw);
  return { bits, label: label(bits), crackTime: crackTime(bits), tips: tips(pw) };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { entropyBits, label, crackTime, tips, assess, isCommon, deleet, COMMON };
}
