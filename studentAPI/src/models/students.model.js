const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1, "Year must be between 1 and 5"],
      max: [5, "Year must be between 1 and 5"],
      validate: {
        validator: Number.isInteger,
        message: "Year must be a whole number between 1 and 5.",
      },
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"],
    },
    age: {
      type: Number,
      min: [1, "Age must be positive"],
      max: [120, "Age must be realistic"],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9]{10}$/, "Phone number must be exactly 10 digits"],
    },
    profile: {
      url: {
        type: String,
        required: [true, "Profile image URL is required"],
      },
      publicId: {
        type: String,
        required: [true, "Profile image public ID is required"],
      },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Student", studentSchema);
