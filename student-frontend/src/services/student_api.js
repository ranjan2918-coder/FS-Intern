import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api/students';

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

/**
 * Converts a plain student payload (with optional File `profile_image`)
 * into FormData compatible with Multer's `upload.single("profile_image")`.
 */
export function buildStudentFormData(studentData) {
  if (studentData instanceof FormData) {
    return studentData;
  }

  const formData = new FormData();

  if (studentData.name !== undefined) {
    formData.append('name', String(studentData.name).trim());
  }
  if (studentData.course !== undefined) {
    formData.append('course', String(studentData.course).trim());
  }
  if (studentData.year !== undefined) {
    formData.append('year', String(studentData.year));
  }
  if (studentData.remove_image) {
    formData.append('remove_image', 'true');
  }
  if (studentData.profile_image instanceof File) {
    formData.append('profile_image', studentData.profile_image);
  }

  return formData;
}

export function getApiErrorMessage(error, fallback = 'Something went wrong.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out while uploading. Please try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Cannot connect to the Student API (http://localhost:3000). Make sure the Node.js server is running.';
  }
  return error?.message || fallback;
}

export const get_students = async () => {
  const res = await api.get('/');
  return res.data;
};

export const get_student = async (id) => {
  const res = await api.get(`/${id}`);
  return res.data;
};

export const create_student = async (studentData) => {
  const payload = buildStudentFormData(studentData);
  const res = await api.post('/', payload);
  return res.data;
};

export const update_student = async (id, studentData) => {
  const payload = buildStudentFormData(studentData);
  const res = await api.put(`/${id}`, payload);
  return res.data;
};

export const patch_student = async (id, studentData) => {
  const payload = buildStudentFormData(studentData);
  const res = await api.patch(`/${id}`, payload);
  return res.data;
};

export const delete_student = async (id) => {
  const res = await api.delete(`/${id}`);
  return res.data;
};
