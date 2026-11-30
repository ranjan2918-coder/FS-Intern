const Student = require("../models/Student");

const ALLOWED_FIELDS = ["name", "course", "year", "email", "age", "phone"];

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
  res.json({ success: true, data: students });
}

async function getStudentById(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  res.json({ success: true, data: student });
}

async function createStudent(req, res) {
  const student = await Student.create(pickStudentFields(req.body));
  res.status(201).json({ success: true, data: student });
}

async function updateStudent(req, res) {
  const updates = pickStudentFields(req.body);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ success: false, message: "No valid fields provided to update" });
  }
  const student = await Student.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  res.json({ success: true, data: student });
}

async function deleteStudent(req, res) {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  res.json({ success: true, message: "Student deleted successfully", id: student._id });
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
