import { useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  Eye,
  ImageOff,
  Loader2,
  UploadCloud,
} from 'lucide-react';
import StudentAvatar from './StudentAvatar';
import { formatDate, formatYearLabel } from '../utils/studentHelpers';

export default function PhotoGalleryView({
  students = [],
  uploadingId = null,
  onQuickUpload,
  onOpenUploadModal,
  onViewStudent,
}) {
  const [photoFilter, setPhotoFilter] = useState('all');
  const [copiedId, setCopiedId] = useState('');

  const withPhotos = students.filter((s) => Boolean(s.profile_image));
  const missingPhotos = students.filter((s) => !s.profile_image);

  const visibleStudents =
    photoFilter === 'collected'
      ? withPhotos
      : photoFilter === 'missing'
        ? missingPhotos
        : students;

  const handleCopyUrl = async (student) => {
    if (!student.profile_image) return;
    try {
      await navigator.clipboard.writeText(student.profile_image);
      setCopiedId(student._id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="gallery-section">
      <div className="gallery-header-bar">
        <div className="gallery-filter-pills" role="group" aria-label="Photo status filter">
          <button
            type="button"
            className={`pill-btn ${photoFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setPhotoFilter('all')}
          >
            All ({students.length})
          </button>
          <button
            type="button"
            className={`pill-btn ${photoFilter === 'collected' ? 'is-active' : ''}`}
            onClick={() => setPhotoFilter('collected')}
          >
            Collected Photos ({withPhotos.length})
          </button>
          <button
            type="button"
            className={`pill-btn ${photoFilter === 'missing' ? 'is-active' : ''}`}
            onClick={() => setPhotoFilter('missing')}
          >
            Missing Photo ({missingPhotos.length})
          </button>
        </div>

        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => onOpenUploadModal()}
        >
          <UploadCloud size={15} />
          Upload New Photo
        </button>
      </div>

      {visibleStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ImageOff size={26} />
          </div>
          <h2>
            {photoFilter === 'collected'
              ? 'No photos collected yet'
              : photoFilter === 'missing'
                ? 'Every student has a photo!'
                : 'No students found'}
          </h2>
          <p>
            {photoFilter === 'collected'
              ? 'Upload a student photo to store it in Cloudinary and collect its URL from the backend.'
              : 'All filtered students already have a profile image saved.'}
          </p>
        </div>
      ) : (
        <div className="photo-gallery-grid">
          {visibleStudents.map((student) => {
            const isUploading = uploadingId === student._id;
            const hasPhoto = Boolean(student.profile_image);

            return (
              <article key={student._id} className="photo-card">
                <div className="photo-card-media">
                  {hasPhoto ? (
                    <img
                      src={student.profile_image}
                      alt={student.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="photo-card-placeholder">
                      <StudentAvatar src="" name={student.name} size="lg" />
                      <span>No photo uploaded</span>
                    </div>
                  )}

                  <span
                    className={`photo-status-badge ${
                      hasPhoto ? 'is-saved' : 'is-missing'
                    }`}
                  >
                    {hasPhoto ? 'Saved in Backend' : 'No Photo'}
                  </span>
                </div>

                <div className="photo-card-body">
                  <div className="photo-card-title">
                    <h3 title={student.name}>{student.name}</h3>
                    <span className="year-badge">
                      {formatYearLabel(student.year)}
                    </span>
                  </div>
                  <p className="student-course" title={student.course}>
                    {student.course}
                  </p>

                  {hasPhoto && (
                    <div className="photo-url-row">
                      <span
                        className="photo-url-text"
                        title={student.profile_image}
                      >
                        {student.image_public_id || student.profile_image}
                      </span>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleCopyUrl(student)}
                        title="Copy backend image URL"
                        aria-label={`Copy image URL for ${student.name}`}
                      >
                        {copiedId === student._id ? (
                          <Check size={14} />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                      <a
                        href={student.profile_image}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        title="Open full image"
                        aria-label={`Open full image for ${student.name}`}
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  )}

                  <div className="photo-card-footer">
                    <span className="photo-date">
                      Updated {formatDate(student.updatedAt)}
                    </span>
                    <div className="photo-card-btns">
                      <button
                        type="button"
                        className="action-btn"
                        onClick={() => onViewStudent(student)}
                        title="View student details"
                      >
                        <Eye size={14} />
                      </button>
                      <label
                        className={`action-btn action-btn--upload ${
                          isUploading ? 'is-disabled' : ''
                        }`}
                      >
                        {isUploading ? (
                          <Loader2 size={14} className="spin" />
                        ) : (
                          <Camera size={14} />
                        )}
                        <span>
                          {isUploading
                            ? 'Uploading...'
                            : hasPhoto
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
                            if (file) onQuickUpload(student, file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
