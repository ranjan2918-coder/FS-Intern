const Student = require("../models/students.model");
const cloudinary = require("../config/cloudinary");

const ALLOWED_FIELDS = ["name", "course", "year", "email", "age", "phone"];

function getUploadedProfileFile(req) {
  return (
    req.files?.profile_image?.[0] ||
    req.files?.profile?.[0] ||
    req.files?.Profile?.[0] ||
    req.file ||
    null
  );
}

function uploadProfile(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "student_profiles", resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

async function deleteFromCloudinary(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Failed to remove old Cloudinary image:", err.message);
  }
}

function pickStudentFields(body = {}) {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

async function getStudents(req, res) {
  const filter = {};
  if (req.query.course) filter.course = req.query.course;
  if (req.query.year !== undefined && req.query.year !== "") {
    const parsedYear = Number(req.query.year);
    if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {
      return res.status(400).json({ success: false, message: "Year must be a whole number between 1 and 5." });
    }
    filter.year = parsedYear;
  }

  const students = await Student.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: students.length, data: students });
}

async function getStudentById(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  res.json({ success: true, data: student });
}

async function createStudent(req, res) {
  const profileFile = getUploadedProfileFile(req);
  const payload = pickStudentFields(req.body);

  if (profileFile) {
    const profile = await uploadProfile(profileFile.buffer);
    payload.profile = profile;
    payload.profile_image = profile.url;
  }

  const student = await Student.create(payload);
  res.status(201).json({ success: true, data: student });
}

async function updateStudent(req, res) {
  const existing = await Student.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  const updates = pickStudentFields(req.body);
  const profileFile = getUploadedProfileFile(req);
  const removeImage = req.body?.remove_image === "true" || req.body?.remove_image === true;

  if (profileFile) {
    const profile = await uploadProfile(profileFile.buffer);
    await deleteFromCloudinary(existing.profile?.publicId);
    updates.profile = profile;
    updates.profile_image = profile.url;
  } else if (removeImage) {
    await deleteFromCloudinary(existing.profile?.publicId);
    updates.profile = { url: "", publicId: "" };
    updates.profile_image = "";
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ success: false, message: "No valid fields provided to update" });
  }

  const student = await Student.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  res.json({ success: true, data: student });
}

async function deleteStudent(req, res) {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  await deleteFromCloudinary(student.profile?.publicId);
  res.json({ success: true, message: "Student deleted successfully", id: student._id });
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
