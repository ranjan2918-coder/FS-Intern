const express = require("express");
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
const { validateStudent } = require("../middleware/validate_student.middleware");

const router = express.Router();

router.route("/").get(getStudents).post(validateStudent, createStudent);
router
  .route("/:id")
  .get(getStudentById)
  .put(validateStudent, updateStudent)
  .patch(updateStudent)
  .delete(deleteStudent);

module.exports = router;
