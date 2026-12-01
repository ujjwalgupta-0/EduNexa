# Novelty and Innovation Report

## Novelty statement

EduNexa integrates AI-assisted learning, assessment generation, activity-based learning analytics, and role-specific student, teacher, and parent views. Its learning heatmap visualizes recorded study activity, while quiz evidence and coursework status support transparent recommendations. The connected workflow aims to help stakeholders see learning participation and assessment outcomes together.

## What is implemented

- Teachers can request Gemini-generated quiz and assignment drafts and review them before saving.
- Students can ask a Gemini-backed tutor for stepwise explanations; assignment context can guide the tutor to coach rather than write a complete response.
- Quiz attempts, lesson completions, and first assignment submissions are represented as persisted learning events. Editing an ungraded assignment submission does not create repeat events.
- Students can view activity at 30-, 90-, and 365-day ranges, lesson completion progress, and recommendations from actual evidence.
- Teacher and parent pages show course-scoped or linked-child lesson progress and 30-day activity heatmaps. Teacher topic review signals use only that teacher's quizzes and require at least three answers below 60% accuracy.

## Limitations and interpretation

- Activity measures recorded participation; it does **not** prove comprehension or achievement.
- The new lesson feature requires the additive migration to be applied to the target database.
- The heatmap records quiz submissions, lesson completions, and first assignment submissions; it does not measure time spent or every later edit to an assignment response.
- UTC defines the day boundary; local/school time display and DST behavior need product review.
- Topic recommendations require at least three answers for a topic and use a simple accuracy threshold. This rule is not a validated predictive model.
- Recommendation quality depends on the amount and correctness of source records.
- AI-generated content may be inaccurate and requires teacher review. Gemini availability and production keys have not been verified here.
- The tutor does not claim to retrieve documents or course files that are not supplied in its request.
- No experimental study has established that EduNexa improves learning outcomes.
- Google OAuth production deployment remains unverified and is explicitly deferred by the project owner.

## Avoid these claims

Do not describe EduNexa as a proven predictive system, autonomous grader, validated learning intervention, or course-content retrieval system. Do not call AI output verified. Do not report fabricated adoption, performance, or evaluation metrics.

## Future evaluation

After the system is stable, evaluate recommendation precision with teacher review, measure quiz question quality, test accessibility with users, and obtain consent before collecting any research or learner analytics beyond operational need.
