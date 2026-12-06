import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Camera,
  ExternalLink,
  Hash,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import StudentAvatar from './StudentAvatar';
import {
  formatDate,
  formatYearLabel,
  validateImageFile,
} from '../utils/studentHelpers';
import { getApiErrorMessage, get_student } from '../services/student_api';

export default function StudentDetailModal({
  student,
  uploading = false,
  onClose,
  onEdit,
  onDelete,
  onQuickUpload,
}) {
  const [liveStudent, setLiveStudent] = useState(student);
  const [loading, setLoading] = useState(Boolean(student?._id));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!student?._id) return undefined;

    let cancelled = false;
    get_student(student._id)
      .then((res) => {
        if (!cancelled && res?.data) {
          setLiveStudent(res.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Could not refresh student record.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [student?._id]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !uploading) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [uploading, onClose]);

  const data = liveStudent || student;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    onQuickUpload?.(data, file);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading) onClose();
      }}
    >
      <div className="modal-card modal-card--detail">
        <div className="detail-hero">
          <button
            type="button"
            className="icon-btn icon-btn--light detail-close"
            onClick={onClose}
            disabled={uploading}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="detail-body">
          <div className="detail-avatar-row">
            <StudentAvatar
              src={data.profile_image}
              name={data.name}
              size="xl"
              className="detail-avatar"
            />
            <div className="detail-avatar-actions">
              {loading && (
                <span className="sync-pill">
                  <Loader2 size={13} className="spin" />
                  Syncing
                </span>
              )}
              <label
                className={`btn btn--ghost btn--sm ${
                  uploading ? 'is-disabled' : ''
                }`}
              >
                {uploading ? (
                  <Loader2 size={14} className="spin" />
                ) : (
                  <Camera size={14} />
                )}
                <span>
                  {uploading
                    ? 'Uploading...'
                    : data.profile_image
                      ? 'Change Photo'
                      : 'Upload Photo'}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploading}
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>

          <div className="detail-heading">
            <h2 id="detail-modal-title">{data.name}</h2>
            <span className="year-badge">{formatYearLabel(data.year)}</span>
          </div>

          {error && <div className="alert alert--warning">{error}</div>}

          <div className="detail-meta-list">
            <div className="detail-meta-item">
              <BookOpen size={16} />
              <div>
                <span className="detail-meta-label">Course</span>
                <span className="detail-meta-value">{data.course}</span>
              </div>
            </div>

            <div className="detail-meta-item">
              <Hash size={16} />
              <div>
                <span className="detail-meta-label">Student ID</span>
                <code className="detail-code">{data._id}</code>
              </div>
            </div>

            <div className="detail-meta-item">
              <ImageIcon size={16} />
              <div className="detail-meta-grow">
                <span className="detail-meta-label">Backend Photo URL</span>
                {data.profile_image ? (
                  <a
                    href={data.profile_image}
                    target="_blank"
                    rel="noreferrer"
                    className="detail-link"
                  >
                    <span>
                      {data.image_public_id || 'View Cloudinary image'}
                    </span>
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <span className="detail-meta-muted">No photo uploaded</span>
                )}
              </div>
            </div>

            <div className="detail-meta-item">
              <Calendar size={16} />
              <div>
                <span className="detail-meta-label">Enrolled / Updated</span>
                <span className="detail-meta-value">
                  {formatDate(data.createdAt)} · Updated{' '}
                  {formatDate(data.updatedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn--danger-outline"
              onClick={() => onDelete(data)}
              disabled={uploading}
            >
              <Trash2 size={15} />
              Delete
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onEdit(data)}
              disabled={uploading}
            >
              <Pencil size={15} />
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
