const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  department: { type: String, trim: true },
  role: { type: String, enum: ["student", "faculty", "admin"], default: "student" }
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema);