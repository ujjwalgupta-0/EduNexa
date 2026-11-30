import { notFound, redirect } from "next/navigation";
import { BookOpen, Clock3 } from "lucide-react";
import WorkspacePageHeader from "@/app/components/WorkspacePageHeader";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LessonCompletionButton from "./LessonCompletionButton";

export default async function StudentCoursePage({ params }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "STUDENT") redirect("/dashboard");
  const { courseId } = await params;
  const enrollment = await prisma.enrollment.findFirst({
    where: { courseId, studentId: session.user.id },
    include: {
      course: {
        include: {
          teacher: { select: { name: true } },
          modules: {
            orderBy: { position: "asc" },
            include: {
              lessons: {
                orderBy: { position: "asc" },
                include: { completions: { where: { studentId: session.user.id }, select: { completedAt: true } } },
              },
            },
          },
        },
      },
    },
  });
  if (!enrollment) notFound();

  const { course } = enrollment;
  const lessons = course.modules.flatMap((module) => module.lessons);
  const completedCount = lessons.filter((lesson) => lesson.completions.length > 0).length;
  const progress = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <main className="ui-page px-5 py-7 sm:px-8 sm:py-9">
      <div className="mx-auto max-w-5xl">
        <WorkspacePageHeader href="/student/courses" backLabel="Back to my courses" />
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
          <p className="ui-eyebrow">{course.subject}</p>
          <h1 className="ui-page-title mt-2 text-3xl">{course.title}</h1>
          {course.description && <p className="mt-3 max-w-3xl leading-7 text-stone-600">{course.description}</p>}
          <p className="mt-4 text-sm text-stone-500">Teacher: {course.teacher.name || "Teacher"}</p>
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm"><span className="font-medium">Lesson progress</span><span className="tabular-nums text-stone-600">{completedCount} of {lessons.length} · {progress}%</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
        </section>

        <section className="mt-8 space-y-5" aria-label="Course lessons">
          <div><h2 className="text-xl font-bold">Course path</h2><p className="mt-1 text-sm text-stone-500">Read each lesson, then mark it complete to track your progress.</p></div>
          {course.modules.length ? course.modules.map((module, index) => (
            <article key={module.id} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
              <p className="ui-eyebrow">Module {index + 1}</p>
              <h3 className="mt-1 text-lg font-semibold">{module.title}</h3>
              {module.lessons.length ? <ol className="mt-4 divide-y divide-stone-100">{module.lessons.map((lesson, lessonIndex) => <li key={lesson.id} className="py-4 first:pt-0 last:pb-0"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><h4 className="font-semibold">{lessonIndex + 1}. {lesson.title}</h4><p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500"><Clock3 size={13} />About {lesson.estimatedMinutes} minutes</p><div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-stone-700">{lesson.content}</div></div><LessonCompletionButton lessonId={lesson.id} initiallyCompleted={lesson.completions.length > 0} /></div></li>)}</ol> : <p className="mt-3 text-sm text-stone-500">Lessons will appear here when your teacher adds them.</p>}
            </article>
          )) : <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center"><BookOpen size={24} className="mx-auto text-stone-400" /><h3 className="mt-3 font-semibold">Your teacher is preparing this course</h3><p className="mt-1 text-sm text-stone-500">New modules and lessons will show up here.</p></div>}
        </section>
      </div>
    </main>
  );
}
