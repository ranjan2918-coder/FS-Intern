import { useState } from 'react';
import { getAvatarPalette, getInitials } from '../utils/studentHelpers';

export default function StudentAvatar({
  src,
  name,
  size = 'md',
  className = '',
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const palette = getAvatarPalette(name);
  const showImage = Boolean(src) && failedUrl !== src;

  return (
    <div
      className={`student-avatar student-avatar--${size} ${className}`.trim()}
      style={
        showImage
          ? undefined
          : { backgroundColor: palette.bg, color: palette.text }
      }
      aria-label={name ? `${name} avatar` : 'Student avatar'}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || 'Student'}
          onError={() => setFailedUrl(src)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
