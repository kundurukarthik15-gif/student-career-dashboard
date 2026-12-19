import { useEffect, useState } from 'react';

const CLASS_LEVELS = ['XI', 'XII'];
const STREAMS = [
  'Science PCM',
  'Science PCB',
  'Commerce',
  'Arts/Humanities',
];

function parseInterests(raw) {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function StudentForm({
  open,
  student,
  submitting,
  serverError,
  onSubmit,
  onClose,
}) {
  const [name, setName] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [stream, setStream] = useState('');
  const [interestsText, setInterestsText] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (student) {
      setName(student.name || '');
      setClassLevel(student.class_level || '');
      setStream(student.stream || '');
      setInterestsText(
        Array.isArray(student.interests) ? student.interests.join(', ') : ''
      );
    } else {
      setName('');
      setClassLevel('');
      setStream('');
      setInterestsText('');
    }
    setErrors({});
  }, [student, open]);

  if (!open) {
    return null;
  }

  function validate() {
    const nextErrors = {};
    const trimmedName = name.trim();
    const parsedInterests = parseInterests(interestsText);

    if (!trimmedName) {
      nextErrors.name = 'Name is required.';
    } else if (trimmedName.length > 100) {
      nextErrors.name = 'Name must be 100 characters or fewer.';
    }

    if (!CLASS_LEVELS.includes(classLevel)) {
      nextErrors.class_level = 'Please select class XI or XII.';
    }

    if (!STREAMS.includes(stream)) {
      nextErrors.stream = 'Please select a valid stream.';
    }

    if (parsedInterests.length < 1) {
      nextErrors.interests = 'Enter at least one career interest.';
    } else if (parsedInterests.length > 10) {
      nextErrors.interests = 'Enter no more than 10 career interests.';
    } else if (parsedInterests.some((item) => item.length > 60)) {
      nextErrors.interests = 'Each interest must be 60 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? parsedInterests : null;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const parsedInterests = validate();
    if (!parsedInterests) {
      return;
    }

    onSubmit({
      name: name.trim(),
      class_level: classLevel,
      stream,
      interests: parsedInterests,
    });
  }

  const isEditing = Boolean(student);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2
            id="student-form-title"
            className="text-xl font-semibold text-slate-900"
          >
            {isEditing ? 'Edit Student' : 'Add Student'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <span className="sr-only">Close</span>
            &#10005;
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <p className="font-medium">{serverError.error}</p>
            {Array.isArray(serverError.details) && serverError.details.length > 0 && (
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                {serverError.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="student-name"
                className="text-sm font-medium text-slate-700"
              >
                Student Name
              </label>
              <span
                className={`text-xs ${
                  name.length > 90
                    ? 'font-medium text-rose-600'
                    : 'text-slate-500'
                }`}
              >
                {name.length}/100
              </span>
            </div>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-class"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Class Level
              </label>
              <select
                id="student-class"
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <option value="">Select class</option>
                {CLASS_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              {errors.class_level && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.class_level}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-stream"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Stream
              </label>
              <select
                id="student-stream"
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <option value="">Select stream</option>
                {STREAMS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.stream && (
                <p className="mt-1 text-xs text-rose-600">{errors.stream}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="student-interests"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Career Interests
            </label>
            <input
              id="student-interests"
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              placeholder="Comma-separated, e.g. Robotics, AI, Software Engineering"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            />
            <p className="mt-1 text-xs text-slate-500">
              Separate multiple interests with commas (1–10 items).
            </p>
            {errors.interests && (
              <p className="mt-1 text-xs text-rose-600">{errors.interests}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg px-4 py-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
