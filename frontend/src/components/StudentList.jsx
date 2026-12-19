import StudentCard from './StudentCard.jsx';

const SKELETON_COUNT = 6;

function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="h-4 w-12 rounded bg-slate-200" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="h-5 w-16 rounded-md bg-slate-200" />
        <div className="h-5 w-28 rounded-md bg-slate-200" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <div className="h-5 w-20 rounded-full bg-slate-200" />
        <div className="h-5 w-24 rounded-full bg-slate-200" />
        <div className="h-5 w-16 rounded-full bg-slate-200" />
      </div>
      <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-2">
        <div className="h-7 w-12 rounded-md bg-slate-200" />
        <div className="h-7 w-14 rounded-md bg-slate-200" />
      </div>
    </div>
  );
}

export default function StudentList({
  students,
  loading,
  hasActiveFilters,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
            />
          </svg>
        </div>
        <h3 className="font-semibold text-slate-900">
          {hasActiveFilters ? 'No matching students' : 'No students yet'}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {hasActiveFilters
            ? 'No students match your current search or filters.'
            : "Click 'Add Student' to create the first one."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {students.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
