const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication token is required" });
  }

  const token = authHeader.slice(7);
  let decoded;
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT configuration is missing" });
    }
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (!mongoose.isValidObjectId(decoded.sub)) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findById(decoded.sub).select("_id role email");
    if (!user) return res.status(401).json({ message: "User no longer exists" });

    req.user = {
      ...decoded,
      sub: String(user._id),
      role: user.role,
      email: user.email
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { authenticateToken };