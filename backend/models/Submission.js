const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },
    assignmentTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000
    },
    status: {
      type: String,
      enum: ["Pending", "Graded"],
      default: "Pending"
    },
    grade: {
      type: String,
      trim: true,
      maxlength: 50,
      default: ""
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: ""
    },
    gradedAt: {
      type: Date,
      default: null
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

submissionSchema.index({ student: 1, createdAt: -1 });
submissionSchema.index({ course: 1, createdAt: -1 });

module.exports = mongoose.model("Submission", submissionSchema);
