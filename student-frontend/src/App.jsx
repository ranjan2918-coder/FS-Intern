import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  Eye,
  GraduationCap,
  Images,
  LayoutGrid,
  List,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import PhotoGalleryView from './components/PhotoGalleryView';
import PhotoUploadModal from './components/PhotoUploadModal';
import StudentAvatar from './components/StudentAvatar';
import StudentDetailModal from './components/StudentDetailModal';
import StudentFormModal from './components/StudentFormModal';
import {
  create_student,
  delete_student,
  getApiErrorMessage,
  get_students,
  patch_student,
  update_student,
} from './services/student_api';
import {
  formatDate,
  formatYearLabel,
  validateImageFile,
  YEAR_OPTIONS,
} from './utils/studentHelpers';
import './App.css';

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');

  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create',
    student: null,
  });
  const [photoModalState, setPhotoModalState] = useState({
    isOpen: false,
    studentId: '',
  });
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);
  const [detailStudent, setDetailStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchStudents = useCallback(async () => {
    setRefreshing(true);
    setApiError('');

    try {
      const res = await get_students();
      const list = Array.isArray(res?.data) ? res.data : [];
      setStudents(list);
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Unable to load students.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    get_students()
      .then((res) => {
        if (!cancelled) {
          setStudents(Array.isArray(res?.data) ? res.data : []);
          setApiError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setApiError(getApiErrorMessage(err, 'Unable to load students.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const uniqueCourses = useMemo(() => {
    const map = new Map();
    students.forEach((student) => {
      if (student.course) {
        const key = student.course.trim().toLowerCase();
        if (!map.has(key)) {
          map.set(key, student.course.trim());
        }
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const stats = useMemo(() => {
    const withPhotos = students.filter((s) => Boolean(s.profile_image)).length;
    const activeYears = new Set(students.map((s) => String(s.year))).size;
    return {
      total: students.length,
      courses: uniqueCourses.length,
      withPhotos,
      activeYears,
    };
  }, [students, uniqueCourses]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
      if (yearFilter !== 'all' && String(student.year) !== yearFilter) {
        return false;
      }
      if (
        courseFilter !== 'all' &&
        student.course?.trim().toLowerCase() !== courseFilter.toLowerCase()
      ) {
        return false;
      }
      if (!query) return true;

      return (
        student.name?.toLowerCase().includes(query) ||
        student.course?.toLowerCase().includes(query) ||
        student._id?.toLowerCase().includes(query) ||
        formatYearLabel(student.year).toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (sortBy === 'year-asc') {
        return Number(a.year || 0) - Number(b.year || 0);
      }
      if (sortBy === 'year-desc') {
        return Number(b.year || 0) - Number(a.year || 0);
      }
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });
  }, [students, searchQuery, yearFilter, courseFilter, sortBy]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    yearFilter !== 'all' ||
    courseFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setYearFilter('all');
    setCourseFilter('all');
  };

  const openCreateModal = () => {
    setFormState({ isOpen: true, mode: 'create', student: null });
  };

  const openEditModal = (student) => {
    setDetailStudent(null);
    setFormState({ isOpen: true, mode: 'edit', student });
  };

  const closeFormModal = () => {
    setFormState({ isOpen: false, mode: 'create', student: null });
  };

  const openPhotoModal = (studentId = '') => {
    setPhotoModalState({ isOpen: true, studentId });
  };

  const closePhotoModal = () => {
    setPhotoModalState({ isOpen: false, studentId: '' });
  };

  const handleSaveStudent = async (payload) => {
    try {
      if (formState.mode === 'edit' && formState.student?._id) {
        const res = await update_student(formState.student._id, payload);
        const updated = res?.data;
        if (updated) {
          setStudents((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          );
        } else {
          await fetchStudents();
        }
        showToast(`Updated ${payload.name}'s profile.`);
      } else {
        const res = await create_student(payload);
        const created = res?.data;
        if (created) {
          setStudents((prev) => [created, ...prev]);
        } else {
          await fetchStudents();
        }
        showToast(`Enrolled ${payload.name} successfully.`);
      }
      closeFormModal();
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Could not save student.'));
    }
  };

  const handlePatchPhoto = async (studentId, imageFile) => {
    const fileError = validateImageFile(imageFile);
    if (fileError) {
      showToast(fileError, 'error');
      throw new Error(fileError);
    }

    setUploadingPhotoId(studentId);
    try {
      const res = await patch_student(studentId, { profile_image: imageFile });
      const updated = res?.data;
      if (updated) {
        setStudents((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setDetailStudent((prev) =>
          prev?._id === updated._id ? updated : prev
        );
        showToast(`Photo uploaded and saved for ${updated.name}.`);
      } else {
        await fetchStudents();
        showToast('Photo uploaded to backend.');
      }
      return updated;
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to upload photo.');
      showToast(msg, 'error');
      throw new Error(msg);
    } finally {
      setUploadingPhotoId(null);
    }
  };

  const handleCreateFromPhotoModal = async (payload) => {
    try {
      const res = await create_student(payload);
      const created = res?.data;
      if (created) {
        setStudents((prev) => [created, ...prev]);
      } else {
        await fetchStudents();
      }
      closePhotoModal();
      showToast(`Created ${payload.name} and saved photo to backend.`);
    } catch (err) {
      throw new Error(
        getApiErrorMessage(err, 'Failed to create student with photo.')
      );
    }
  };

  const handleUploadFromPhotoModal = async (studentId, imageFile) => {
    await handlePatchPhoto(studentId, imageFile);
    closePhotoModal();
  };

  const handleQuickFileUpload = (student, file) => {
    handlePatchPhoto(student._id, file).catch(() => {
      // Error already surfaced via toast
    });
  };

  const handleDeleteStudent = async (student) => {
    try {
      await delete_student(student._id);
      setStudents((prev) => prev.filter((item) => item._id !== student._id));
      setDeleteTarget(null);
      setDetailStudent((prev) => (prev?._id === student._id ? null : prev));
      showToast(`Deleted ${student.name}.`);
    } catch (err) {
      showToast(
        getApiErrorMessage(err, 'Failed to delete student.'),
        'error'
      );
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              <GraduationCap size={22} />
            </div>
            <div>
              <h1>Student Directory</h1>
              <p>Manage enrollments, profile photos, and backend records</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={fetchStudents}
              disabled={refreshing || loading}
              title="Refresh from API"
            >
              <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => openPhotoModal()}
            >
              <Camera size={16} />
              <span>Upload Photo</span>
            </button>

            <button
              type="button"
              className="btn btn--primary"
              onClick={openCreateModal}
            >
              <Plus size={17} />
              <span>Add Student</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="stats-grid" aria-label="Overview statistics">
          <article className="stat-card">
            <div className="stat-icon stat-icon--indigo">
              <Users size={18} />
            </div>
            <div>
              <span className="stat-label">Total Students</span>
              <strong className="stat-value">{stats.total}</strong>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon stat-icon--emerald">
              <BookOpen size={18} />
            </div>
            <div>
              <span className="stat-label">Active Courses</span>
              <strong className="stat-value">{stats.courses}</strong>
            </div>
          </article>

          <article className="stat-card">
            <div className="stat-icon stat-icon--amber">
              <GraduationCap size={18} />
            </div>
            <div>
              <span className="stat-label">Year Cohorts</span>
              <strong className="stat-value">{stats.activeYears}</strong>
            </div>
          </article>

          <button
            type="button"
            className={`stat-card stat-card--interactive ${
              viewMode === 'photos' ? 'is-selected' : ''
            }`}
            onClick={() => setViewMode('photos')}
            title="View all photos collected in backend"
          >
            <div className="stat-icon stat-icon--violet">
              <Camera size={18} />
            </div>
            <div>
              <span className="stat-label">Collected Photos</span>
              <strong className="stat-value">{stats.withPhotos}</strong>
            </div>
          </button>
        </section>

        <section className="toolbar" aria-label="Filter and view controls">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, course, year, or student ID..."
              aria-label="Search students"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-input-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="toolbar-controls">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter by year"
            >
              <option value="all">All Years</option>
              {YEAR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
            >
              <option value="all">All Courses</option>
              {uniqueCourses.map((courseName) => (
                <option key={courseName} value={courseName}>
                  {courseName}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort students"
            >
              <option value="newest">Newest First</option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="year-asc">Year (1 → 5)</option>
              <option value="year-desc">Year (5 → 1)</option>
            </select>

            <div className="view-toggle" role="group" aria-label="View layout">
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'table' ? 'is-active' : ''}`}
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                title="Table view"
              >
                <List size={16} />
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'photos' ? 'is-active' : ''}`}
                onClick={() => setViewMode('photos')}
                aria-label="Collected photos gallery"
                title="Collected photos gallery"
              >
                <Images size={16} />
              </button>
            </div>
          </div>
        </section>

        {apiError && (
          <div className="alert alert--banner" role="alert">
            <div>
              <strong>Connection Issue:</strong> {apiError}
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={fetchStudents}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="students-grid" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="skeleton-card">
                <div className="skeleton-row">
                  <div className="skeleton-circle" />
                  <div className="skeleton-lines">
                    <div className="skeleton-line skeleton-line--lg" />
                    <div className="skeleton-line skeleton-line--sm" />
                  </div>
                </div>
                <div className="skeleton-line skeleton-line--md" />
              </div>
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <GraduationCap size={28} />
            </div>
            <h2>
              {hasActiveFilters
                ? 'No matching students'
                : 'No students enrolled yet'}
            </h2>
            <p>
              {hasActiveFilters
                ? 'Try adjusting your search term or active filters.'
                : 'Add a student or upload a student photo to store it in the backend.'}
            </p>
            <div className="empty-actions">
              {hasActiveFilters ? (
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              ) : (
                <div className="empty-btn-row">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => openPhotoModal()}
                  >
                    <Camera size={16} />
                    Upload Photo
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={openCreateModal}
                  >
                    <Plus size={16} />
                    Add First Student
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="results-bar">
              <span>
                Showing <strong>{filteredStudents.length}</strong> of{' '}
                <strong>{students.length}</strong> students
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={clearFilters}
                >
                  Reset filters
                </button>
              )}
            </div>

            {viewMode === 'photos' ? (
              <PhotoGalleryView
                students={filteredStudents}
                uploadingId={uploadingPhotoId}
                onQuickUpload={handleQuickFileUpload}
                onOpenUploadModal={openPhotoModal}
                onViewStudent={(student) => setDetailStudent(student)}
              />
            ) : viewMode === 'grid' ? (
              <div className="students-grid">
                {filteredStudents.map((student) => {
                  const isUploading = uploadingPhotoId === student._id;
                  return (
                    <article key={student._id} className="student-card">
                      <div className="student-card-top">
                        <StudentAvatar
                          src={student.profile_image}
                          name={student.name}
                          size="md"
                        />
                        <div className="student-card-identity">
                          <h3 title={student.name}>{student.name}</h3>
                          <p className="student-course" title={student.course}>
                            {student.course}
                          </p>
                        </div>
                        <span className="year-badge">
                          {formatYearLabel(student.year)}
                        </span>
                      </div>

                      <div className="student-card-meta">
                        <span>Added {formatDate(student.createdAt)}</span>
                        <span className="student-id-chip" title={student._id}>
                          ID · {student._id?.slice(-6)}
                        </span>
                      </div>

                      <div className="student-card-actions student-card-actions--four">
                        <label
                          className={`action-btn action-btn--upload ${
                            isUploading ? 'is-disabled' : ''
                          }`}
                          title="Upload or replace photo"
                        >
                          {isUploading ? (
                            <Loader2 size={14} className="spin" />
                          ) : (
                            <Camera size={14} />
                          )}
                          <span>{isUploading ? '...' : 'Photo'}</span>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            className="sr-only"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (file) handleQuickFileUpload(student, file);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => setDetailStudent(student)}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => openEditModal(student)}
                        >
                          <Pencil size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="action-btn action-btn--danger"
                          onClick={() => setDeleteTarget(student)}
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Year</th>
                      <th>Photo</th>
                      <th>Added</th>
                      <th className="th-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => {
                      const isUploading = uploadingPhotoId === student._id;
                      return (
                        <tr key={student._id}>
                          <td>
                            <div className="table-student-cell">
                              <StudentAvatar
                                src={student.profile_image}
                                name={student.name}
                                size="sm"
                              />
                              <div>
                                <strong>{student.name}</strong>
                                <span className="table-subid">
                                  {student._id?.slice(-8)}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>{student.course}</td>
                          <td>
                            <span className="year-badge">
                              {formatYearLabel(student.year)}
                            </span>
                          </td>
                          <td>
                            <label
                              className={`action-btn action-btn--upload action-btn--inline ${
                                isUploading ? 'is-disabled' : ''
                              }`}
                            >
                              {isUploading ? (
                                <Loader2 size={13} className="spin" />
                              ) : (
                                <Camera size={13} />
                              )}
                              <span>
                                {isUploading
                                  ? 'Uploading...'
                                  : student.profile_image
                                    ? 'Replace'
                                    : 'Upload'}
                              </span>
                              <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                className="sr-only"
                                disabled={isUploading}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  if (file) handleQuickFileUpload(student, file);
                                }}
                              />
                            </label>
                          </td>
                          <td>{formatDate(student.createdAt)}</td>
                          <td className="td-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => setDetailStudent(student)}
                              title="View student"
                              aria-label={`View ${student.name}`}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => openEditModal(student)}
                              title="Edit student"
                              aria-label={`Edit ${student.name}`}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--danger"
                              onClick={() => setDeleteTarget(student)}
                              title="Delete student"
                              aria-label={`Delete ${student.name}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      {formState.isOpen && (
        <StudentFormModal
          key={`${formState.mode}-${formState.student?._id || 'new'}`}
          mode={formState.mode}
          initialStudent={formState.student}
          existingCourses={uniqueCourses}
          onClose={closeFormModal}
          onSubmit={handleSaveStudent}
        />
      )}

      {photoModalState.isOpen && (
        <PhotoUploadModal
          key={photoModalState.studentId || 'photo-modal'}
          students={students}
          initialStudentId={photoModalState.studentId}
          existingCourses={uniqueCourses}
          onClose={closePhotoModal}
          onUploadExisting={handleUploadFromPhotoModal}
          onCreateWithPhoto={handleCreateFromPhotoModal}
        />
      )}

      {detailStudent && (
        <StudentDetailModal
          key={`${detailStudent._id}-${detailStudent.updatedAt || ''}`}
          student={detailStudent}
          uploading={uploadingPhotoId === detailStudent._id}
          onClose={() => setDetailStudent(null)}
          onEdit={openEditModal}
          onDelete={(student) => setDeleteTarget(student)}
          onQuickUpload={handleQuickFileUpload}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          key={deleteTarget._id}
          student={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteStudent}
        />
      )}

      {toast && (
        <div
          className={`toast toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
