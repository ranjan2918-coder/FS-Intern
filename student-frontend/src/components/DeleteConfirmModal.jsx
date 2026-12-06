import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import StudentAvatar from './StudentAvatar';
import { formatYearLabel } from '../utils/studentHelpers';

export default function DeleteConfirmModal({
  student,
  onCancel,
  onConfirm,
}) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleting, onCancel]);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(student);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
    >
      <div className="modal-card modal-card--confirm">
        <div className="modal-header">
          <div className="confirm-title-wrap">
            <span className="confirm-icon">
              <AlertTriangle size={20} />
            </span>
            <h2 id="delete-modal-title">Delete Student</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <p className="confirm-message">
          Are you sure you want to remove this student? This permanently deletes
          their record and profile photo.
        </p>

        <div className="confirm-preview">
          <StudentAvatar
            src={student.profile_image}
            name={student.name}
            size="md"
          />
          <div>
            <strong>{student.name}</strong>
            <span>
              {student.course} · {formatYearLabel(student.year)}
            </span>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={16} className="spin" />}
            {deleting ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>
      </div>
    </div>
  );
}
