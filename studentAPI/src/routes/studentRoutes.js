const express = require("express");
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
const { validateStudent } = require("../middleware/validate_student.middleware");
const upload = require("../middleware/updatemiddleware");

const router = express.Router();
const profileUpload = upload.fields([
  { name: "profile_image", maxCount: 1 },
  { name: "profile", maxCount: 1 },
  { name: "Profile", maxCount: 1 },
]);

router.route("/").get(getStudents).post(profileUpload, validateStudent, createStudent);
router
  .route("/:id")
  .get(getStudentById)
  .put(profileUpload, validateStudent, updateStudent)
  .patch(profileUpload, updateStudent)
  .delete(deleteStudent);

module.exports = router;
