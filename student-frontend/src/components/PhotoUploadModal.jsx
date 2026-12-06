import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  UploadCloud,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import StudentAvatar from './StudentAvatar';
import {
  COMMON_COURSES,
  formatYearLabel,
  validateImageFile,
  validateStudentForm,
  YEAR_OPTIONS,
} from '../utils/studentHelpers';

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function PhotoUploadModal({
  students = [],
  initialStudentId = '',
  existingCourses = [],
  onClose,
  onUploadExisting,
  onCreateWithPhoto,
}) {
  const hasStudents = students.length > 0;
  const [targetMode, setTargetMode] = useState(
    hasStudents ? 'existing' : 'new'
  );
  const [selectedId, setSelectedId] = useState(
    initialStudentId || students[0]?._id || ''
  );

  // Fields for creating a new student along with photo upload
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('1');

  const [imageFile, setImageFile] = useState(null);
  const [objectPreviewUrl, setObjectPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (objectPreviewUrl) {
        URL.revokeObjectURL(objectPreviewUrl);
      }
    };
  }, [objectPreviewUrl]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const selectedStudent =
    students.find((item) => item._id === selectedId) || null;

  const courseSuggestions = Array.from(
    new Set([...existingCourses, ...COMMON_COURSES])
  ).sort((a, b) => a.localeCompare(b));

  const handleFileSelected = (file) => {
    if (!file) return;
    const fileError = validateImageFile(file);
    if (fileError) {
      setErrors((prev) => ({ ...prev, profile_image: fileError }));
      return;
    }
    setErrors((prev) => ({ ...prev, profile_image: undefined }));
    setImageFile(file);
    setObjectPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    handleFileSelected(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const nextErrors = {};
    if (!imageFile) {
      nextErrors.profile_image = 'Please choose an image file to upload.';
    } else {
      const fileErr = validateImageFile(imageFile);
      if (fileErr) nextErrors.profile_image = fileErr;
    }

    if (targetMode === 'existing') {
      if (!selectedId) {
        nextErrors.selectedId = 'Please select a student.';
      }
    } else {
      const studentErrors = validateStudentForm({
        name,
        course,
        year,
        imageFile,
      });
      Object.assign(nextErrors, studentErrors);
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (targetMode === 'existing') {
        await onUploadExisting(selectedId, imageFile);
      } else {
        await onCreateWithPhoto({
          name: name.trim(),
          course: course.trim(),
          year: Number(year),
          profile_image: imageFile,
        });
      }
    } catch (err) {
      setServerError(err.message || 'Photo upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewSrc =
    objectPreviewUrl ||
    (targetMode === 'existing' ? selectedStudent?.profile_image || '' : '');

  const previewName =
    targetMode === 'existing'
      ? selectedStudent?.name || 'Student'
      : name || 'New Student';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-upload-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card modal-card--form">
        <div className="modal-header">
          <div>
            <h2 id="photo-upload-title">Upload Student Photo</h2>
            <p className="modal-subtitle">
              Photos are sent to the Node.js backend, stored in Cloudinary, and
              saved to MongoDB.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="student-form">
          {serverError && (
            <div className="alert alert--error" role="alert">
              {serverError}
            </div>
          )}

          {hasStudents && (
            <div className="segmented-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={targetMode === 'existing'}
                className={`segmented-tab ${
                  targetMode === 'existing' ? 'is-active' : ''
                }`}
                onClick={() => {
                  setTargetMode('existing');
                  setErrors({});
                }}
                disabled={submitting}
              >
                <Users size={15} />
                <span>Existing Student</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={targetMode === 'new'}
                className={`segmented-tab ${
                  targetMode === 'new' ? 'is-active' : ''
                }`}
                onClick={() => {
                  setTargetMode('new');
                  setErrors({});
                }}
                disabled={submitting}
              >
                <UserPlus size={15} />
                <span>New Student + Photo</span>
              </button>
            </div>
          )}

          {targetMode === 'existing' ? (
            <div className="form-field">
              <label htmlFor="photo-student-select">
                Select Student <span className="required">*</span>
              </label>
              <select
                id="photo-student-select"
                value={selectedId}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  if (errors.selectedId) {
                    setErrors((prev) => ({ ...prev, selectedId: undefined }));
                  }
                }}
                disabled={submitting}
                className={errors.selectedId ? 'input--error' : ''}
              >
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name} — {student.course} (
                    {formatYearLabel(student.year)})
                    {student.profile_image ? ' ✓ Has photo' : ''}
                  </option>
                ))}
              </select>
              {errors.selectedId && (
                <p className="field-error">{errors.selectedId}</p>
              )}
            </div>
          ) : (
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="quick-name">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  id="quick-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="e.g. Priya Nair"
                  disabled={submitting}
                  className={errors.name ? 'input--error' : ''}
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>

              <div className="form-field">
                <label htmlFor="quick-course">
                  Course <span className="required">*</span>
                </label>
                <input
                  id="quick-course"
                  type="text"
                  list="photo-course-suggestions"
                  value={course}
                  onChange={(e) => {
                    setCourse(e.target.value);
                    if (errors.course) {
                      setErrors((prev) => ({ ...prev, course: undefined }));
                    }
                  }}
                  placeholder="e.g. Computer Science"
                  disabled={submitting}
                  className={errors.course ? 'input--error' : ''}
                />
                <datalist id="photo-course-suggestions">
                  {courseSuggestions.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
                {errors.course && (
                  <p className="field-error">{errors.course}</p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="quick-year">
                  Year <span className="required">*</span>
                </label>
                <select
                  id="quick-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  disabled={submitting}
                >
                  {YEAR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="photo-drop-card">
            <div className="photo-preview-box">
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={previewName}
                  className="photo-preview-img"
                />
              ) : (
                <StudentAvatar src="" name={previewName} size="xl" />
              )}
              <span className="photo-preview-caption">
                {imageFile
                  ? `${imageFile.name} (${formatFileSize(imageFile.size)})`
                  : targetMode === 'existing' && selectedStudent?.profile_image
                    ? 'Current backend photo'
                    : 'No photo selected yet'}
              </span>
            </div>

            <div
              className={`dropzone dropzone--tall ${
                isDragging ? 'dropzone--active' : ''
              } ${errors.profile_image ? 'dropzone--error' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
                disabled={submitting}
              />
              <div className="dropzone-icon">
                {imageFile ? (
                  <ImagePlus size={22} />
                ) : (
                  <UploadCloud size={22} />
                )}
              </div>
              <div className="dropzone-copy">
                <span className="dropzone-title">
                  {imageFile
                    ? 'Click or drag to choose another photo'
                    : 'Drop student photo here or click to browse'}
                </span>
                <span className="dropzone-hint">
                  JPG, JPEG, PNG, or WEBP · Max 5 MB
                </span>
              </div>
              {imageFile && (
                <span className="file-ready-pill">
                  <CheckCircle2 size={14} />
                  Ready
                </span>
              )}
            </div>
            {errors.profile_image && (
              <p className="field-error">{errors.profile_image}</p>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Camera size={16} />
              )}
              {submitting ? 'Uploading to backend...' : 'Upload Photo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
