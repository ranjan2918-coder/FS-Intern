export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const YEAR_OPTIONS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' },
  { value: '5', label: '5th Year' },
];

export const COMMON_COURSES = [
  'Computer Science',
  'Information Technology',
  'Software Engineering',
  'Data Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Business Administration',
];

export function formatYearLabel(year) {
  const match = YEAR_OPTIONS.find((opt) => opt.value === String(year));
  return match ? match.label : `Year ${year}`;
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTES = [
  { bg: '#eef2ff', text: '#4338ca' },
  { bg: '#ecfdf5', text: '#047857' },
  { bg: '#fff7ed', text: '#c2410c' },
  { bg: '#fdf2f8', text: '#be185d' },
  { bg: '#eff6ff', text: '#1d4ed8' },
  { bg: '#f5f3ff', text: '#6d28d9' },
  { bg: '#ecfeff', text: '#0e7490' },
];

export function getAvatarPalette(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function validateImageFile(file) {
  if (!file) return null;
  const fileName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    fileName.endsWith(ext)
  );
  const hasValidMime = ALLOWED_IMAGE_TYPES.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return 'Only JPG, JPEG, PNG, and WEBP images are allowed.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image must be 5 MB or smaller.';
  }
  return null;
}

export function validateStudentForm({ name, course, year, imageFile }) {
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Name is required and must be at least 2 characters.';
  }

  if (!course || typeof course !== 'string' || course.trim() === '') {
    errors.course = 'Course is required.';
  }

  const parsedYear = Number(year);
  if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {
    errors.year = 'Year must be a whole number between 1 and 5.';
  }

  if (imageFile) {
    const imageError = validateImageFile(imageFile);
    if (imageError) {
      errors.profile_image = imageError;
    }
  }

  return errors;
}
