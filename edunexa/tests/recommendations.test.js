import test from "node:test";
import assert from "node:assert/strict";
import { buildStudentRecommendations } from "../lib/recommendations.js";

test("recommends an overdue assignment with the assignment as evidence", () => {
  const recommendations = buildStudentRecommendations({
    pendingAssignments: [{ id: "a1", title: "Lab report", submitted: false, dueAt: "2020-01-01T00:00:00.000Z" }],
  });

  assert.equal(recommendations[0].title, "Finish Lab report");
  assert.equal(recommendations[0].href, "/student/assignments/a1");
  assert.match(recommendations[0].reason, /due/);
});

test("recommends topic review only when enough recent answers show a weak area", () => {
  const recommendations = buildStudentRecommendations({
    attempts: [{ answers: [
      { isCorrect: true, question: { topic: "Fractions" } },
      { isCorrect: false, question: { topic: "Fractions" } },
      { isCorrect: false, question: { topic: "Fractions" } },
    ] }],
  });

  assert.equal(recommendations[0].title, "Review Fractions");
  assert.equal(recommendations[0].reason, "1 of 3 recent answers were correct.");

  const insufficientEvidence = buildStudentRecommendations({
    attempts: [{ answers: [
      { isCorrect: false, question: { topic: "Fractions" } },
      { isCorrect: false, question: { topic: "Fractions" } },
    ] }],
  });
  assert.equal(insufficientEvidence.length, 0);
});

test("links next lesson and available quiz and limits recommendations to three", () => {
  const recommendations = buildStudentRecommendations({
    nextLesson: { id: "l1", title: "Cell membrane", courseId: "c1", courseTitle: "Biology" },
    pendingQuizzes: [{ id: "q1", title: "Cell quiz", courseTitle: "Biology" }],
    pendingAssignments: [
      { id: "a1", title: "Lab", submitted: false, dueAt: "2020-01-01T00:00:00.000Z" },
      { id: "a2", title: "Earlier lab", submitted: false, dueAt: "2019-01-01T00:00:00.000Z" },
    ],
  });

  assert.equal(recommendations.length, 3);
  assert.equal(recommendations[0].id, "assignment-a2");
  assert.equal(recommendations[1].href, "/student/courses/c1");
  assert.equal(recommendations[2].href, "/student/quizzes/q1");
});
