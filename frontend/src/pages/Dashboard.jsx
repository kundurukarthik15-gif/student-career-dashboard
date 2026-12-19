import { useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import StudentList from '../components/StudentList.jsx';
import StudentForm from '../components/StudentForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../services/studentApi.js';

const EMPTY_STATS = { total: 0, xi: 0, xii: 0, streams: 0 };

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState(null);
  const [search, setSearch] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [stream, setStream] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchStudents() {
      setLoading(true);
      setListError(null);
      try {
        const res = await getStudents({
          search,
          class: classLevel,
          stream,
        });
        if (!controller.signal.aborted) {
          setStudents(Array.isArray(res?.data) ? res.data : []);
          if (res?.meta?.stats) {
            setStats(res.meta.stats);
          }
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setListError(err.message || 'Failed to load students.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchStudents();

    return () => {
      controller.abort();
    };
  }, [search, classLevel, stream, refreshKey]);

  useEffect(() => {
    if (!feedback) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setFeedback(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [feedback]);

  function handleAddClick() {
    setEditingStudent(null);
    setFormError(null);
    setFormOpen(true);
  }

  function handleEditClick(student) {
    setEditingStudent(student);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, payload);
        setFeedback({ type: 'success', message: 'Student updated' });
      } else {
        await createStudent(payload);
        setFeedback({ type: 'success', message: 'Student added' });
      }
      setFormOpen(false);
      setEditingStudent(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFormError({
        error: err.message || 'Request failed.',
        details: Array.isArray(err.details) ? err.details : [],
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleDeleteClick(student) {
    setPendingDelete(student);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) {
      return;
    }

    setDeleting(true);
    try {
      await deleteStudent(pendingDelete.id);
      setPendingDelete(null);
      setFeedback({ type: 'success', message: 'Student deleted' });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setPendingDelete(null);
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to delete student.',
      });
    } finally {
      setDeleting(false);
    }
  }

  function handleCancelDelete() {
    if (!deleting) {
      setPendingDelete(null);
    }
  }

  function handleClearFilters() {
    setSearch('');
    setClassLevel('');
    setStream('');
  }

  const hasActiveFilters = Boolean(search || classLevel || stream);

  const statCards = [
    { label: 'Total', value: stats.total, border: 'border-t-indigo-500' },
    { label: 'Class XI', value: stats.xi, border: 'border-t-slate-400' },
    { label: 'Class XII', value: stats.xii, border: 'border-t-slate-900' },
    { label: 'Streams', value: stats.streams, border: 'border-t-emerald-500' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-6">
          <div>
            <h1 className="text-2xl font-bold">
              Student Career Exploration Dashboard
            </h1>
            <p className="text-sm text-indigo-100">Study Elevator</p>
          </div>
          <button
            type="button"
            onClick={handleAddClick}
            className="cursor-pointer shrink-0 rounded-lg bg-white px-4 py-2 font-semibold text-indigo-600 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600"
          >
            Add Student
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <section
          aria-label="Student statistics"
          className="grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {statCards.map((card) => (
            <div
              key={card.label}
              className={`rounded-xl border border-slate-200 border-t-4 bg-white p-4 shadow-sm ${card.border}`}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          ))}
        </section>

        <section aria-label="Search and filters">
          <SearchBar
            search={search}
            classLevel={classLevel}
            stream={stream}
            onSearchChange={setSearch}
            onClassChange={setClassLevel}
            onStreamChange={setStream}
            onClear={handleClearFilters}
          />
        </section>

        {feedback && (
          <div
            role="status"
            className={`rounded-lg border p-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {listError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            {listError}
          </div>
        )}

        <StudentList
          students={students}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
        />
      </main>

      <StudentForm
        open={formOpen}
        student={editingStudent}
        submitting={submitting}
        serverError={formError}
        onSubmit={handleFormSubmit}
        onClose={() => {
          if (!submitting) {
            setFormOpen(false);
            setFormError(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Student"
        message={
          pendingDelete
            ? `Are you sure you want to delete ${pendingDelete.name}? This action cannot be undone.`
            : ''
        }
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        cancelLabel="Cancel"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
