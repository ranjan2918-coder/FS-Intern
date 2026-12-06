import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, UploadCloud, X } from 'lucide-react';
import StudentAvatar from './StudentAvatar';
import {
  COMMON_COURSES,
  validateImageFile,
  validateStudentForm,
  YEAR_OPTIONS,
} from '../utils/studentHelpers';

export default function StudentFormModal({
  mode = 'create',
  initialStudent = null,
  existingCourses = [],
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit' && Boolean(initialStudent);

  const [name, setName] = useState(
    isEdit ? initialStudent.name || '' : ''
  );
  const [course, setCourse] = useState(
    isEdit ? initialStudent.course || '' : ''
  );
  const [year, setYear] = useState(
    isEdit ? String(initialStudent.year || '1') : '1'
  );
  const [imageFile, setImageFile] = useState(null);
  const [objectPreviewUrl, setObjectPreviewUrl] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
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

  const hasSavedPhoto = Boolean(isEdit && initialStudent?.profile_image);
  const previewUrl =
    objectPreviewUrl ||
    (hasSavedPhoto && !removeExistingImage
      ? initialStudent.profile_image
      : '');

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
    setRemoveExistingImage(false);
    setImageFile(file);
    setObjectPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearSelectedFile = () => {
    setImageFile(null);
    setObjectPreviewUrl('');
    setErrors((prev) => ({ ...prev, profile_image: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleToggleRemoveSavedPhoto = () => {
    setImageFile(null);
    setObjectPreviewUrl('');
    setRemoveExistingImage((prev) => !prev);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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

    const validationErrors = validateStudentForm({
      name,
      course,
      year,
      imageFile,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        course: course.trim(),
        year: Number(year),
        ...(imageFile
          ? { profile_image: imageFile }
          : removeExistingImage
            ? { remove_image: true }
            : {}),
      });
    } catch (err) {
      setServerError(err.message || 'Failed to save student.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-card modal-card--form">
        <div className="modal-header">
          <div>
            <h2 id="student-form-title">
              {isEdit ? 'Edit Student Profile' : 'Enroll New Student'}
            </h2>
            <p className="modal-subtitle">
              {isEdit
                ? 'Update student details or replace their profile photo.'
                : 'Add a student record to the directory.'}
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

          <div className="upload-section">
            <div className="upload-preview-wrap">
              <StudentAvatar
                src={previewUrl}
                name={name || initialStudent?.name || 'New Student'}
                size="lg"
              />
              {imageFile ? (
                <button
                  type="button"
                  className="text-btn text-btn--danger"
                  onClick={handleClearSelectedFile}
                  disabled={submitting}
                >
                  Revert photo
                </button>
              ) : hasSavedPhoto ? (
                <button
                  type="button"
                  className="text-btn text-btn--danger"
                  onClick={handleToggleRemoveSavedPhoto}
                  disabled={submitting}
                >
                  {removeExistingImage ? 'Keep saved photo' : 'Remove photo'}
                </button>
              ) : null}
            </div>

            <div
              className={`dropzone ${isDragging ? 'dropzone--active' : ''} ${
                errors.profile_image ? 'dropzone--error' : ''
              }`}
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
                {imageFile ? <ImagePlus size={20} /> : <UploadCloud size={20} />}
              </div>
              <div className="dropzone-copy">
                <span className="dropzone-title">
                  {imageFile
                    ? imageFile.name
                    : isEdit
                      ? 'Click or drag to replace photo'
                      : 'Click or drag profile photo'}
                </span>
                <span className="dropzone-hint">
                  JPG, PNG, or WEBP up to 5 MB (optional)
                </span>
              </div>
            </div>
            {errors.profile_image && (
              <p className="field-error">{errors.profile_image}</p>
            )}
          </div>

          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="student-name">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="e.g. Aarav Sharma"
                disabled={submitting}
                className={errors.name ? 'input--error' : ''}
                autoFocus
              />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="student-course">
                Course / Program <span className="required">*</span>
              </label>
              <input
                id="student-course"
                type="text"
                list="course-suggestions"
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
              <datalist id="course-suggestions">
                {courseSuggestions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
              {errors.course && <p className="field-error">{errors.course}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="student-year">
                Academic Year <span className="required">*</span>
              </label>
              <select
                id="student-year"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  if (errors.year) {
                    setErrors((prev) => ({ ...prev, year: undefined }));
                  }
                }}
                disabled={submitting}
                className={errors.year ? 'input--error' : ''}
              >
                {YEAR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.year && <p className="field-error">{errors.year}</p>}
            </div>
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
              {submitting && <Loader2 size={16} className="spin" />}
              {submitting
                ? isEdit
                  ? 'Saving changes...'
                  : 'Enrolling student...'
                : isEdit
                  ? 'Save Changes'
                  : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
