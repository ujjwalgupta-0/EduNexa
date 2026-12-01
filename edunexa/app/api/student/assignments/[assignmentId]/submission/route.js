import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request, { params }) {
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Sign in to submit your work." }, { status: 401 });
  if (session.user.role !== "STUDENT") return Response.json({ error: "Student access is required." }, { status: 403 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Enter your work and try again." }, { status: 400 });
  }
  const response = typeof body.response === "string" ? body.response.trim() : "";
  if (response.length < 1 || response.length > 20000) {
    return Response.json({ error: "Your response must be between 1 and 20,000 characters." }, { status: 400 });
  }

  const { assignmentId } = await params;
  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, course: { enrollments: { some: { studentId: session.user.id } } } },
    select: { id: true, courseId: true },
  });
  if (!assignment) return Response.json({ error: "This assignment is not available in your courses." }, { status: 404 });

  try {
    const result = await prisma.$transaction(async (tx) => {
      const inserted = await tx.assignmentSubmission.createMany({
        data: [{ assignmentId, studentId: session.user.id, response }],
        skipDuplicates: true,
      });
      if (inserted.count === 1) {
        await tx.learningActivity.create({
          data: {
            studentId: session.user.id,
            courseId: assignment.courseId,
            assignmentId,
            type: "ASSIGNMENT_SUBMITTED",
          },
        });
      } else {
        const updated = await tx.assignmentSubmission.updateMany({
          where: { assignmentId, studentId: session.user.id, grade: null },
          data: { response, submittedAt: new Date() },
        });
        if (!updated.count) {
          const error = new Error("This submission has been graded and can no longer be changed.");
          error.code = "SUBMISSION_GRADED";
          throw error;
        }
      }
      const submission = await tx.assignmentSubmission.findUnique({
        where: { assignmentId_studentId: { assignmentId, studentId: session.user.id } },
        select: { id: true, response: true, submittedAt: true, grade: true, feedback: true },
      });
      return { submission, created: inserted.count === 1 };
    });
    return Response.json({ submission: result.submission }, { status: result.created ? 201 : 200 });
  } catch (error) {
    if (error?.code === "SUBMISSION_GRADED") return Response.json({ error: error.message }, { status: 409 });
    throw error;
  }
}
