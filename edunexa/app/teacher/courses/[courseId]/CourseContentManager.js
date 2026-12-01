"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CourseContentManager({ courseId, modules, archived = false }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function addContent(event, kind, moduleId) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, moduleId, title: values.get("title"), content: values.get("content"), estimatedMinutes: Number(values.get("estimatedMinutes")) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save course content.");
      form.reset();
      setMessage(kind === "module" ? "Module added." : "Lesson added.");
      router.refresh();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveContent(event, kind, id) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/content`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, title: values.get("title"), content: values.get("content"), estimatedMinutes: Number(values.get("estimatedMinutes")) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update course content.");
      setMessage(kind === "module" ? "Module updated." : "Lesson updated.");
      router.refresh();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  if (archived) {
    return (
      <section className="mt-8 space-y-4" aria-label="Archived course content">
        {modules.length ? modules.map((module, index) => (
          <article key={module.id} className="ui-panel p-5 sm:p-6">
            <p className="ui-eyebrow">Module {index + 1}</p>
            <h2 className="mt-1 text-xl font-semibold">{module.title}</h2>
            {module.lessons.length ? <ul className="mt-4 divide-y divide-stone-100">{module.lessons.map((lesson) => <li key={lesson.id} className="py-3 first:pt-0 last:pb-0"><p className="font-medium">{lesson.title}<span className="ml-2 text-xs font-normal text-stone-500">{lesson.estimatedMinutes} min</span></p><details className="mt-2 text-sm"><summary className="w-fit cursor-pointer text-amber-900">Read lesson content</summary><p className="mt-2 whitespace-pre-wrap leading-6 text-stone-700">{lesson.content}</p></details></li>)}</ul> : <p className="mt-3 text-sm text-stone-500">This module has no lessons.</p>}
          </article>
        )) : <p className="ui-panel p-5 text-sm text-stone-500">This archived course has no modules.</p>}
      </section>
    );
  }

  return (
    <>
      <form onSubmit={(event) => addContent(event, "module")} className="mt-6 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row">
        <label className="sr-only" htmlFor="module-title">Module title</label>
        <input id="module-title" name="title" required maxLength={160} placeholder="For example, Cell structure" className="ui-field min-w-0 flex-1 px-4 py-3" />
        <button disabled={saving} className="ui-primary px-5 py-3 text-sm font-semibold disabled:opacity-60">{saving ? "Saving…" : "Add module"}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-3 text-sm text-emerald-800">{message}</p>}
      <section className="mt-8 space-y-4" aria-label="Course modules and lessons">
        {modules.length ? modules.map((module, index) => (
          <article key={module.id} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
            <p className="ui-eyebrow">Module {index + 1}</p>
            <h2 className="mt-1 text-xl font-semibold">{module.title}</h2>
            <details className="mt-3 text-sm"><summary className="w-fit cursor-pointer font-medium text-amber-900">Edit module title</summary><form onSubmit={(event) => saveContent(event, "module", module.id)} className="mt-3 flex flex-col gap-2 rounded-xl bg-stone-50 p-3 sm:flex-row"><label className="sr-only" htmlFor={`edit-module-${module.id}`}>Module title</label><input id={`edit-module-${module.id}`} name="title" defaultValue={module.title} required maxLength={160} className="ui-field min-w-0 flex-1 px-3 py-2" /><button disabled={saving} className="ui-primary px-4 py-2 text-xs font-semibold disabled:opacity-60">Save module</button></form></details>
            {module.lessons.length ? <ul className="mt-4 divide-y divide-stone-100">{module.lessons.map((lesson) => <li key={lesson.id} className="py-3 first:pt-0 last:pb-0"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{lesson.title}</span><span className="text-xs text-stone-500">{lesson.estimatedMinutes} min</span></div><details className="mt-2 text-sm"><summary className="w-fit cursor-pointer text-amber-900">Edit lesson</summary><form onSubmit={(event) => saveContent(event, "lesson", lesson.id)} className="mt-3 grid gap-3 rounded-xl bg-stone-50 p-4 sm:grid-cols-2"><label className="text-sm font-medium">Lesson title<input name="title" defaultValue={lesson.title} required maxLength={160} className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label><label className="text-sm font-medium">Estimated minutes<input name="estimatedMinutes" type="number" min="1" max="240" defaultValue={lesson.estimatedMinutes} required className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label><label className="text-sm font-medium sm:col-span-2">Lesson content<textarea name="content" defaultValue={lesson.content} required maxLength={20000} rows={5} className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label><div className="sm:col-span-2"><button disabled={saving} className="ui-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-60">Save lesson</button></div></form></details></li>)}</ul> : <p className="mt-3 text-sm text-stone-500">Add the first lesson to this module.</p>}
            <form onSubmit={(event) => addContent(event, "lesson", module.id)} className="mt-5 grid gap-3 rounded-xl bg-stone-50 p-4 sm:grid-cols-2">
              <h3 className="text-sm font-semibold sm:col-span-2">Add a lesson</h3>
              <label className="text-sm font-medium">Lesson title<input name="title" required maxLength={160} className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label>
              <label className="text-sm font-medium">Estimated minutes<input name="estimatedMinutes" type="number" min="1" max="240" defaultValue="10" required className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label>
              <label className="text-sm font-medium sm:col-span-2">Lesson content<textarea name="content" required maxLength={20000} rows={5} placeholder="Write the lesson explanation, examples, and key ideas…" className="ui-field mt-1.5 w-full px-3 py-2.5 font-normal" /></label>
              <div className="sm:col-span-2"><button disabled={saving} className="ui-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-60">{saving ? "Saving…" : "Add lesson"}</button></div>
            </form>
          </article>
        )) : <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center"><h2 className="font-semibold">Start with a module</h2><p className="mt-2 text-sm text-stone-500">Organize your course into modules, then add lessons for students to complete.</p></div>}
      </section>
    </>
  );
}
