"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Circle } from "lucide-react";

export default function LessonCompletionButton({ lessonId, initiallyCompleted }) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initiallyCompleted);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function markComplete() {
    if (completed || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/student/lessons/${lessonId}/complete`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not record lesson completion.");
      setCompleted(true);
      router.refresh();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="shrink-0 text-right">
      <button type="button" onClick={markComplete} disabled={completed || saving} className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition ${completed ? "bg-emerald-50 text-emerald-800" : "bg-amber-500 text-stone-950 hover:bg-amber-400 disabled:opacity-60"}`}>
        {completed ? <Check size={14} /> : <Circle size={14} />}{completed ? "Completed" : saving ? "Saving…" : "Mark complete"}
      </button>
      {error && <p role="alert" className="mt-1 max-w-44 text-xs text-red-700">{error}</p>}
    </div>
  );
}
