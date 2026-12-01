"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CourseManager({ courses }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCourseRequest(method, payload) {
    const response = await fetch("/api/teacher/courses", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not update this course.");
    return result;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await sendCourseRequest("POST", {
        title: form.get("title"),
        subject: form.get("subject"),
        description: form.get("description"),
      });
      formElement.reset();
      router.refresh();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveCourse(event, courseId) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await sendCourseRequest("PATCH", {
        id: courseId,
        title: form.get("title"),
        subject: form.get("subject"),
        description: form.get("description"),
      });
      setMessage("Course details updated.");
      router.refresh();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  async function setArchived(course, action) {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const result = await sendCourseRequest("PATCH", { id: course.id, action });
      setMessage(result.message);
      router.refresh();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={submit} className="ui-panel mt-6 grid gap-4 p-6 sm:grid-cols-2">
        <label className="text-sm font-medium">Course title<input name="title" required maxLength={120} className="ui-field mt-2 w-full px-4 py-3 font-normal" placeholder="Introduction to Biology" /></label>
        <label className="text-sm font-medium">Subject<input name="subject" required maxLength={80} className="ui-field mt-2 w-full px-4 py-3 font-normal" placeholder="Biology" /></label>
        <label className="text-sm font-medium sm:col-span-2">Description <span className="font-normal text-gray-500">(optional)</span><textarea name="description" maxLength={1000} rows={3} className="ui-field mt-2 w-full px-4 py-3 font-normal" placeholder="What will students learn?" /></label>
        <div className="sm:col-span-2"><button disabled={loading} className="ui-primary px-5 py-3 text-sm font-semibold disabled:opacity-60">{loading ? "Creating…" : "Create course"}</button>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}</div>
      </form>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-lg font-semibold">Courses you teach</h2><p className="mt-1 text-sm text-stone-500">Archive completed courses to pause new enrollment while keeping their records.</p></div>
          {message && <p role="status" className="text-sm text-emerald-800">{message}</p>}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        {courses.length ? (
          <div className="mt-4 space-y-3">
            {courses.map((course) => {
              const archived = Boolean(course.archivedAt);
              return (
                <article key={course.id} className={`ui-panel flex flex-wrap items-start justify-between gap-4 p-5 ${archived ? "opacity-80" : ""}`}>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{course.subject}{archived ? " · Archived" : ""}</p>
                    <h3 className="mt-1 text-lg font-semibold">{course.title}</h3>
                    {!archived && <div className="mt-2 flex flex-wrap items-center gap-4">
                      <Link href={`/teacher/courses/${course.id}`} className="inline-flex text-sm font-semibold text-amber-900 hover:underline">Manage lessons</Link>
                      <details className="text-sm"><summary className="w-fit cursor-pointer font-medium text-stone-600">Edit course details</summary>
                        <form onSubmit={(event) => saveCourse(event, course.id)} className="mt-3 grid gap-3 rounded-xl bg-stone-50 p-4 sm:grid-cols-2">
                          <label className="text-sm font-medium">Title<input name="title" defaultValue={course.title} required maxLength={120} className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label>
                          <label className="text-sm font-medium">Subject<input name="subject" defaultValue={course.subject} required maxLength={80} className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label>
                          <label className="text-sm font-medium sm:col-span-2">Description<textarea name="description" defaultValue={course.description} maxLength={1000} rows={3} className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label>
                          <div className="sm:col-span-2"><button disabled={loading} className="ui-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-60">Save course</button></div>
                        </form>
                      </details>
                    </div>}
                    {course.description && <p className="mt-2 text-sm text-gray-600">{course.description}</p>}
                    <p className="mt-2 text-xs text-gray-500">{course._count.enrollments} enrolled</p>
                    {archived && <p className="mt-2 text-xs text-stone-500">Existing students keep access to their course records. New students cannot join while it is archived.</p>}
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    {!archived && <div className="rounded-xl bg-gray-100 px-4 py-3"><p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Join code</p><p className="mt-1 font-mono text-sm font-bold tracking-widest">{course.joinCode}</p></div>}
                    <button type="button" disabled={loading} onClick={() => setArchived(course, archived ? "restore" : "archive")} className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60">{archived ? "Restore course" : "Archive course"}</button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="mt-3 text-sm text-gray-500">You haven’t created a course yet.</p>}
      </section>
    </>
  );
}
