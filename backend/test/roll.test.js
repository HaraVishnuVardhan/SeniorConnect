const test = require("node:test");
const assert = require("node:assert/strict");
const { deriveBatchYear, studyYearFor } = require("../utils/roll");

test("derives the enrollment year from the last five digits of a roll number", () => {
  assert.equal(deriveBatchYear("AM.EN.U4ELC26001"), 2026);
  assert.equal(deriveBatchYear("am-en-u4elc-23001"), 2023);
});

test("rejects roll numbers without the expected year and serial suffix", () => {
  assert.equal(deriveBatchYear("AM.EN.U4ELC26"), null);
  assert.equal(deriveBatchYear(""), null);
});

test("caps the displayed study year between one and four", () => {
  assert.equal(studyYearFor(2026, 2026), 1);
  assert.equal(studyYearFor(2024, 2026), 3);
  assert.equal(studyYearFor(2018, 2026), 4);
});
