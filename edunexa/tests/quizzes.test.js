import test from "node:test";
import assert from "node:assert/strict";
import { validateQuizPayload } from "../lib/quizzes.js";

const validQuiz = {
  title: "Fractions",
  courseId: "course-1",
  questions: [{ prompt: "What is 1/2 + 1/2?", options: ["0", "1", "2", "3"], correctOptionIndex: 1, topic: "Fractions" }],
};

test("accepts and normalizes a valid multiple-choice quiz", () => {
  const result = validateQuizPayload(validQuiz);
  assert.equal(result.error, undefined);
  assert.equal(result.data.questions[0].position, 0);
});

test("rejects duplicate options and invalid answer indexes", () => {
  const duplicate = structuredClone(validQuiz);
  duplicate.questions[0].options = ["same", "same", "other", "last"];
  assert.match(validateQuizPayload(duplicate).error, /duplicate options/i);

  const invalidKey = structuredClone(validQuiz);
  invalidKey.questions[0].correctOptionIndex = 5;
  assert.match(validateQuizPayload(invalidKey).error, /correct answer/i);
});

test("rejects missing course and out-of-range question counts", () => {
  const noCourse = structuredClone(validQuiz);
  noCourse.courseId = "";
  assert.match(validateQuizPayload(noCourse).error, /course/i);

  const noQuestions = structuredClone(validQuiz);
  noQuestions.questions = [];
  assert.match(validateQuizPayload(noQuestions).error, /between 1 and 30/i);
});
