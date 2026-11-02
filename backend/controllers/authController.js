const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const register = async (req, res) => {
  try {
    const { name, email, password, department, facultyKey } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email already registered" });
    
    // Assign faculty role if secret key matches, otherwise default to student
    const role = facultyKey === process.env.FACULTY_SECRET ? "faculty" : "student";
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.create({ name, email, password: hashedPassword, department, role });
    res.status(201).json({ message: "Registration successful", user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: "Server error during registration" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    
    // Inject the real MongoDB role into the JWT
    const token = jwt.sign(
      { email: user.email, role: user.role }, 
      process.env.JWT_SECRET, 
      { subject: String(user._id), expiresIn: "1h" }
    );
    
    res.status(200).json({ token, student: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: "Server error during login" });
  }
};

module.exports = { register, login };