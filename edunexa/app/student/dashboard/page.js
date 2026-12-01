import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentDashboard from "@/app/components/dashboard/StudentDashboard";
import { buildStudentRecommendations } from "@/lib/recommendations";
import { createActivityHeatmap } from "@/lib/learning-analytics";
import { prisma } from "@/lib/prisma";

export default async function StudentDashboardPage() {
    const session = await auth()
    
    if (!session?.user) {
        redirect("/login");
    }
    
    if (session.user.role !== "STUDENT") {
        redirect("/dashboard");
    }

    const activitySince = new Date();
    activitySince.setUTCHours(0, 0, 0, 0);
    activitySince.setUTCDate(activitySince.getUTCDate() - 364);

    const [enrollments, attempts, topicAttempts, activities, assignments] = await Promise.all([
        prisma.enrollment.findMany({
            where: { studentId: session.user.id },
            include: {
                course: {
                    include: {
                        teacher: { select: { name: true } },
                        quizzes: {
                            where: { status: "PUBLISHED" },
                            select: {
                                id: true,
                                title: true,
                                attempts: { where: { studentId: session.user.id }, select: { id: true } },
                            },
                            orderBy: { publishedAt: "desc" },
                        },
                        modules: {
                            orderBy: { position: "asc" },
                            include: {
                                lessons: {
                                    orderBy: { position: "asc" },
                                    select: {
                                        id: true,
                                        completions: { where: { studentId: session.user.id }, select: { lessonId: true } },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        }),
        prisma.quizAttempt.findMany({
            where: { studentId: session.user.id },
            select: { score: true, totalQuestions: true },
        }),
        prisma.quizAttempt.findMany({
            where: { studentId: session.user.id },
            include: { answers: { include: { question: { select: { topic: true } } } } },
            orderBy: { submittedAt: "desc" },
            take: 20,
        }),
        prisma.learningActivity.findMany({
            where: { studentId: session.user.id, occurredAt: { gte: activitySince } },
            select: { occurredAt: true },
        }),
        prisma.assignment.findMany({
            where: { course: { enrollments: { some: { studentId: session.user.id } } } },
            include: {
                course: { select: { title: true } },
                submissions: { where: { studentId: session.user.id }, select: { grade: true } },
            },
            orderBy: { dueAt: "asc" },
        }),
    ]);

    const courses = enrollments.map(({ course }) => ({
        id: course.id,
        title: course.title,
        subject: course.subject,
        teacherName: course.teacher.name,
        availableQuizCount: course.quizzes.length,
        completedQuizCount: course.quizzes.filter((quiz) => quiz.attempts.length > 0).length,
        lessonCount: course.modules.reduce((total, module) => total + module.lessons.length, 0),
        completedLessonCount: course.modules.reduce((total, module) => total + module.lessons.filter((lesson) => lesson.completions.length > 0).length, 0),
    }));
    const pendingQuizzes = enrollments.flatMap(({ course }) => course.quizzes
        .filter((quiz) => quiz.attempts.length === 0)
        .map((quiz) => ({ id: quiz.id, title: quiz.title, courseTitle: course.title, subject: course.subject })));
    const nextLesson = enrollments.flatMap(({ course }) => course.modules.flatMap((module) => module.lessons
        .filter((lesson) => lesson.completions.length === 0)
        .map((lesson) => ({ id: lesson.id, title: lesson.title, courseId: course.id, courseTitle: course.title }))))[0] || null;
    const pendingAssignments = assignments
        .filter((assignment) => assignment.submissions[0]?.grade === null || assignment.submissions[0]?.grade === undefined)
        .map((assignment) => ({
            id: assignment.id,
            title: assignment.title,
            courseTitle: assignment.course.title,
            dueAt: assignment.dueAt?.toISOString() || null,
            submitted: assignment.submissions.length > 0,
        }));
    const averageScore = attempts.length
        ? `${Math.round(attempts.reduce((sum, attempt) => sum + (attempt.score / attempt.totalQuestions) * 100, 0) / attempts.length)}%`
        : "No scores yet";
    const activityHeatmap = createActivityHeatmap(activities, 365);
    const activeDays = createActivityHeatmap(activities, 30).filter(({ count }) => count > 0).length;
    const recommendations = buildStudentRecommendations({ attempts: topicAttempts, pendingAssignments, nextLesson, pendingQuizzes });

    return(
        <StudentDashboard
            studentName={session.user.name}
            courses={courses}
            pendingQuizzes={pendingQuizzes}
            pendingAssignments={pendingAssignments}
            aiConfigured={Boolean(process.env.GEMINI_API_KEY)}
            activityHeatmap={activityHeatmap}
            recommendations={recommendations}
            stats={{ courseCount: courses.length, averageScore, pendingQuizCount: pendingQuizzes.length, activeDays }}
        />

    )
}
