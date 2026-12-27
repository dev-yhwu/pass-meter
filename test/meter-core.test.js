// Run with: node --test
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { entropyBits, label, crackTime, assess, isCommon, tips } = require("../meter-core.js");

test("empty password is zero bits", () => {
  assert.strictEqual(entropyBits(""), 0);
  assert.strictEqual(crackTime(0), "instantly");
});

test("common passwords are capped as very weak", () => {
  assert.ok(entropyBits("password") <= 8);
  assert.strictEqual(label(entropyBits("123456")), "Very weak");
  assert.strictEqual(label(entropyBits("kathmandu")), "Very weak");
});

test("leetspeak variants of common passwords are still common", () => {
  assert.ok(isCommon("p@ssw0rd"));
  assert.ok(isCommon("1l0vey0u"));
  assert.ok(isCommon("k@thm@ndu123"));
  assert.ok(entropyBits("p@ssw0rd") <= 8);
  assert.match(tips("p@ssw0rd").join(" "), /common password underneath/);
  assert.ok(!isCommon("correct horse battery staple"));
  assert.ok(!isCommon("Xk9$mQ2!zv"));
});

test("long passphrase beats short complex password", () => {
  const phrase = entropyBits("correct horse battery staple");
  const short = entropyBits("Xk9$mQ2!");
  assert.ok(phrase > short, `${phrase} should beat ${short}`);
});

test("repetition is penalised", () => {
  assert.ok(entropyBits("aaaaaaaaaaaa") < entropyBits("akxmqpwzrtbv"));
});

test("sequences and trailing years are penalised", () => {
  assert.ok(entropyBits("abcdefgh99") < entropyBits("akxmqpwz99"));
  assert.ok(entropyBits("Sunshine2024") < entropyBits("Sunshine!xkq"));
});

test("labels step up with bits", () => {
  assert.strictEqual(label(10), "Very weak");
  assert.strictEqual(label(35), "Weak");
  assert.strictEqual(label(50), "Okay");
  assert.strictEqual(label(70), "Strong");
  assert.strictEqual(label(100), "Very strong");
});

test("crack time grows with bits", () => {
  assert.strictEqual(crackTime(20), "instantly");
  assert.match(crackTime(80), /year/);
  assert.match(crackTime(200), /universe/);
});

test("assess returns the full shape", () => {
  const r = assess("Tr0ub4dor&3xkq");
  assert.ok(r.bits > 40);
  assert.ok(r.label);
  assert.ok(r.crackTime);
  assert.ok(Array.isArray(r.tips) && r.tips.length > 0);
});
