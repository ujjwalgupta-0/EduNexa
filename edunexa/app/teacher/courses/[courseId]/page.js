import { notFound, redirect } from "next/navigation";
import WorkspacePageHeader from "@/app/components/WorkspacePageHeader";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CourseContentManager from "./CourseContentManager";

export default async function TeacherCourseContentPage({ params }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "TEACHER") redirect("/dashboard");
  const { courseId } = await params;
  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId: session.user.id },
    include: { modules: { orderBy: { position: "asc" }, include: { lessons: { orderBy: { position: "asc" }, select: { id: true, title: true, estimatedMinutes: true } } } } },
  });
  if (!course) notFound();

  return (
    <main className="ui-page px-5 py-7 sm:px-8 sm:py-9">
      <div className="mx-auto max-w-5xl">
        <WorkspacePageHeader href="/teacher/courses" backLabel="Back to courses" />
        <p className="ui-eyebrow">{course.subject} · Course content</p>
        <h1 className="ui-page-title mt-2 text-3xl">{course.title}</h1>
        <p className="mt-3 max-w-2xl text-gray-600">Build a clear learning path with modules and lessons. Students in this course can read and complete each lesson.</p>
        <CourseContentManager courseId={course.id} modules={course.modules} />
      </div>
    </main>
  );
}
