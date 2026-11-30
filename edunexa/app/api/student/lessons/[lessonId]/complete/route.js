import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_request, { params }) {
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Authentication required" }, { status: 401 });
  if (session.user.role !== "STUDENT") return Response.json({ error: "Student access required" }, { status: 403 });

  const { lessonId } = await params;
  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, module: { course: { enrollments: { some: { studentId: session.user.id } } } } },
    select: { id: true, module: { select: { courseId: true } } },
  });
  if (!lesson) return Response.json({ error: "Lesson not found in your enrolled courses." }, { status: 404 });

  const completedAt = new Date();
  const created = await prisma.$transaction(async (tx) => {
    const result = await tx.lessonCompletion.createMany({
      data: [{ lessonId: lesson.id, studentId: session.user.id, completedAt }],
      skipDuplicates: true,
    });
    if (result.count === 1) {
      await tx.learningActivity.create({
        data: {
          studentId: session.user.id,
          courseId: lesson.module.courseId,
          lessonId: lesson.id,
          type: "LESSON_COMPLETED",
          occurredAt: completedAt,
        },
      });
    }
    return result.count === 1;
  });

  return Response.json({ completed: true, alreadyCompleted: !created });
}
