export function buildStudentRecommendations({ attempts = [], pendingAssignments = [], nextLesson = null, pendingQuizzes = [] }) {
  const recommendations = [];
  const now = new Date();

  const overdue = pendingAssignments
    .filter((assignment) => !assignment.submitted && assignment.dueAt && new Date(assignment.dueAt) < now)
    .sort((left, right) => new Date(left.dueAt) - new Date(right.dueAt))[0];
  if (overdue) {
    recommendations.push({
      id: `assignment-${overdue.id}`,
      title: `Finish ${overdue.title}`,
      reason: `This assignment was due ${new Date(overdue.dueAt).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "UTC" })}.`,
      href: `/student/assignments/${overdue.id}`,
      action: "Open assignment",
    });
  }

  const topicTotals = new Map();
  for (const attempt of attempts) {
    for (const answer of attempt.answers || []) {
      const topic = answer.question?.topic?.trim();
      if (!topic) continue;
      const total = topicTotals.get(topic) || { correct: 0, responses: 0 };
      total.responses += 1;
      if (answer.isCorrect) total.correct += 1;
      topicTotals.set(topic, total);
    }
  }
  const needsReview = [...topicTotals.entries()]
    .map(([topic, total]) => ({ topic, ...total, accuracy: total.correct / total.responses }))
    .filter(({ responses, accuracy }) => responses >= 3 && accuracy < 0.6)
    .sort((left, right) => left.accuracy - right.accuracy)[0];
  if (needsReview) {
    recommendations.push({
      id: `topic-${needsReview.topic}`,
      title: `Review ${needsReview.topic}`,
      reason: `${needsReview.correct} of ${needsReview.responses} recent answers were correct.`,
      href: "/student/quizzes",
      action: "Review quiz results",
    });
  }

  if (nextLesson) {
    recommendations.push({
      id: `lesson-${nextLesson.id}`,
      title: `Continue ${nextLesson.courseTitle}`,
      reason: `Next lesson: ${nextLesson.title}. Completing it will update your learning activity.`,
      href: `/student/courses/${nextLesson.courseId}`,
      action: "Open lesson",
    });
  }

  if (pendingQuizzes.length && recommendations.length < 3) {
    const quiz = pendingQuizzes[0];
    recommendations.push({
      id: `quiz-${quiz.id}`,
      title: `Try ${quiz.title}`,
      reason: `A quiz is ready in ${quiz.courseTitle}.`,
      href: `/student/quizzes/${quiz.id}`,
      action: "Start quiz",
    });
  }

  return recommendations.slice(0, 3);
}
