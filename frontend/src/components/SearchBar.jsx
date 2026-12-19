import { useEffect, useState } from 'react';

const CLASS_OPTIONS = ['XI', 'XII'];
const STREAM_OPTIONS = [
  'Science PCM',
  'Science PCB',
  'Commerce',
  'Arts/Humanities',
];

export default function SearchBar({
  search,
  classLevel,
  stream,
  onSearchChange,
  onClassChange,
  onStreamChange,
  onClear,
}) {
  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    if (localSearch === search) {
      return undefined;
    }

    const timer = setTimeout(() => {
      onSearchChange(localSearch);
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearch, search, onSearchChange]);

  const hasFilters = Boolean(localSearch || search || classLevel || stream);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-4">
        <div>
          <label htmlFor="student-search" className="sr-only">
            Search students by name
          </label>
          <input
            id="student-search"
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search students by name..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          />
        </div>

        <div>
          <label htmlFor="class-filter" className="sr-only">
            Filter by class
          </label>
          <select
            id="class-filter"
            value={classLevel}
            onChange={(e) => onClassChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <option value="">All Classes</option>
            {CLASS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="stream-filter" className="sr-only">
            Filter by stream
          </label>
          <select
            id="stream-filter"
            value={stream}
            onChange={(e) => onStreamChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <option value="">All Streams</option>
            {STREAM_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center md:justify-end">
          {hasFilters && (
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer text-sm text-slate-600 underline hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
