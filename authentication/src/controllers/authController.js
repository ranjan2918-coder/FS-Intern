const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId,
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

async function register(req, res) {
  const { name, email, password } = req.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    password.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email, and a password of at least 8 characters are required",
    });
  }

  const user = await User.create({ name: name.trim(), email, password });
  const token = createToken(user.id);

  return res.status(201).json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
  const passwordMatches =
    user && (await bcrypt.compare(password, user.password));

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  return res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
    token: createToken(user.id),
  });
}

async function getProfile(req, res) {
  const user = await User.findById(req.userId).select("name email");
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  return res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

module.exports = { register, login, getProfile };
