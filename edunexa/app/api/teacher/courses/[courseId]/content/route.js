import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request, { params }) {
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Authentication required" }, { status: 401 });
  if (session.user.role !== "TEACHER") return Response.json({ error: "Teacher access required" }, { status: 403 });

  const { courseId } = await params;
  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId: session.user.id, archivedAt: null },
    select: { id: true },
  });
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title || title.length > 160) return Response.json({ error: "Enter a title under 160 characters." }, { status: 400 });

  try {
    if (body.kind === "module") {
      const position = await prisma.courseModule.count({ where: { courseId } });
      const courseModule = await prisma.courseModule.create({ data: { courseId, title, position } });
      return Response.json({ module: courseModule }, { status: 201 });
    }

    if (body.kind !== "lesson") return Response.json({ error: "Choose a module or lesson." }, { status: 400 });
    const moduleId = typeof body.moduleId === "string" ? body.moduleId : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const estimatedMinutes = Number(body.estimatedMinutes);
    if (!content || content.length > 20000) return Response.json({ error: "Add lesson content under 20,000 characters." }, { status: 400 });
    if (!Number.isInteger(estimatedMinutes) || estimatedMinutes < 1 || estimatedMinutes > 240) return Response.json({ error: "Set an estimated time between 1 and 240 minutes." }, { status: 400 });

    const lessonModule = await prisma.courseModule.findFirst({ where: { id: moduleId, courseId }, select: { id: true } });
    if (!lessonModule) return Response.json({ error: "Choose a module in this course." }, { status: 404 });
    const position = await prisma.lesson.count({ where: { moduleId } });
    const lesson = await prisma.lesson.create({ data: { moduleId, title, content, estimatedMinutes, position } });
    return Response.json({ lesson }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") return Response.json({ error: "Content was added at the same time. Refresh and try again." }, { status: 409 });
    throw error;
  }
}

export async function PATCH(request, { params }) {
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Authentication required" }, { status: 401 });
  if (session.user.role !== "TEACHER") return Response.json({ error: "Teacher access required" }, { status: 403 });

  const { courseId } = await params;
  const course = await prisma.course.findFirst({ where: { id: courseId, teacherId: session.user.id, archivedAt: null }, select: { id: true } });
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const id = typeof body?.id === "string" ? body.id : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!id || !title || title.length > 160) return Response.json({ error: "Enter a title under 160 characters." }, { status: 400 });

  if (body.kind === "module") {
    const updated = await prisma.courseModule.updateMany({ where: { id, courseId }, data: { title } });
    if (!updated.count) return Response.json({ error: "Module not found" }, { status: 404 });
    return Response.json({ updated: true });
  }

  if (body.kind !== "lesson") return Response.json({ error: "Choose a module or lesson." }, { status: 400 });
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const estimatedMinutes = Number(body.estimatedMinutes);
  if (!content || content.length > 20000) return Response.json({ error: "Add lesson content under 20,000 characters." }, { status: 400 });
  if (!Number.isInteger(estimatedMinutes) || estimatedMinutes < 1 || estimatedMinutes > 240) return Response.json({ error: "Set an estimated time between 1 and 240 minutes." }, { status: 400 });
  const lesson = await prisma.lesson.findFirst({ where: { id, module: { courseId } }, select: { id: true } });
  if (!lesson) return Response.json({ error: "Lesson not found" }, { status: 404 });
  await prisma.lesson.update({ where: { id: lesson.id }, data: { title, content, estimatedMinutes } });
  return Response.json({ updated: true });
}
