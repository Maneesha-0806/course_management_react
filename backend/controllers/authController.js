const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Constant-time comparison; an unset or empty FACULTY_SECRET never matches.
function isValidFacultyKey(provided) {
  const secret = process.env.FACULTY_SECRET;
  if (typeof secret !== "string" || secret.length === 0) return false;
  if (typeof provided !== "string") return false;
  const providedBuffer = Buffer.from(provided);
  const secretBuffer = Buffer.from(secret);
  if (providedBuffer.length !== secretBuffer.length) return false;
  return crypto.timingSafeEqual(providedBuffer, secretBuffer);
}

const register = async (req, res, next) => {
  try {
    const { name, email, password, department, facultyKey } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const hasFacultyKey = Object.prototype.hasOwnProperty.call(req.body, "facultyKey");

    if (hasFacultyKey && !isValidFacultyKey(facultyKey)) {
      return res.status(403).json({ message: "Invalid faculty invite code" });
    }
    if (hasFacultyKey && !normalizedEmail.endsWith("@academiax.edu")) {
      return res.status(400).json({ message: "Faculty registration requires an @academiax.edu email address" });
    }

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const role = hasFacultyKey ? "faculty" : "student";
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      department: department.trim(),
      role
    });

    res.status(201).json({
      message: "Registration successful",
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error); // duplicate-key races are mapped to 409 by the error middleware
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing");
    const expiresIn = process.env.JWT_EXPIRES_IN || "1h";

    const token = jwt.sign(
      { email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { subject: String(user._id), expiresIn, algorithm: "HS256" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      tokenType: "Bearer",
      expiresIn,
      student: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
