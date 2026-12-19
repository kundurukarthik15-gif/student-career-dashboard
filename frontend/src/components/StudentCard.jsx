const STREAM_BADGE_STYLES = {
  'Science PCM': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'Science PCB': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Commerce: 'bg-amber-100 text-amber-700 border-amber-200',
  'Arts/Humanities': 'bg-rose-100 text-rose-700 border-rose-200',
};

const CLASS_BADGE_STYLES = {
  XI: 'bg-slate-100 text-slate-700',
  XII: 'bg-slate-900 text-white',
};

export default function StudentCard({ student, onEdit, onDelete }) {
  const streamStyle =
    STREAM_BADGE_STYLES[student.stream] ||
    'bg-slate-100 text-slate-700 border-slate-200';
  const classStyle =
    CLASS_BADGE_STYLES[student.class_level] || 'bg-slate-100 text-slate-700';
  const interests = Array.isArray(student.interests) ? student.interests : [];

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
      <header className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{student.name}</h3>
        <span className="shrink-0 text-xs text-slate-400">
          ID #{student.id}
        </span>
      </header>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium ${classStyle}`}
          >
            Class {student.class_level}
          </span>
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${streamStyle}`}
          >
            {student.stream}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {interests.map((interest) => (
            <span
              key={interest}
              className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      <footer className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-2">
        <button
          type="button"
          onClick={() => onEdit(student)}
          className="cursor-pointer rounded-md px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(student)}
          className="cursor-pointer rounded-md px-3 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
        >
          Delete
        </button>
      </footer>
    </article>
  );
}
