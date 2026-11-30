const mongoose = require("mongoose");
const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  instructor: { type: String, required: true, trim: true, maxlength: 200 },
  instructorUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, enum: ["Active", "Draft"], default: "Active" }
}, { timestamps: true });

courseSchema.index({ instructorUser: 1 });

module.exports = mongoose.model("Course", courseSchema);