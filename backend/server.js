const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");
const mongoose = require('mongoose');
const helmet = require("helmet");
const http = require("http");
const { Server } = require("socket.io");
const { configureSocket } = require("./socket");

dotenv.config();

const courseRoutes = require("./routes/courseRoutes");
const authRoutes = require("./routes/authRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const learningProgressRoutes = require("./routes/learningProgressRoutes");
const studentRoutes = require("./routes/studentRoutes");
const profileRoutes = require("./routes/profileRoutes");
const messageRoutes = require("./routes/messageRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const submissionRoutes = require("./routes/submissionRoutes");

const notFound = require("./middleware/notFoundMiddleware");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((origin) => origin.trim());
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(Object.assign(new Error("Origin not allowed by CORS"), { status: 403 }));
    }
}));
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/", (req, res) => {
    res.json({
        message: "Student Course Management API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, message: "Backend is healthy", timestamp: new Date().toISOString() });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/courses", courseRoutes);
app.use("/api/v1/enrollments", enrollmentRoutes);
app.use("/api/v1/progress", learningProgressRoutes);
app.use("/api/v1/students", studentRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/messages", messageRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/submissions", submissionRoutes);

app.use(notFound); 
app.use(errorHandler); 

const PORT = Number(process.env.PORT) || 5005;

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowedOrigins } });
configureSocket(io);

server.on("error", (error) => {
    console.error("❌ Fatal Server Error:", error);
});

async function shutdown(reason, exitCode) {
    console.log(`${reason}; shutting down gracefully`);
    if (server.listening) {
        // io.close() disconnects websocket clients and closes the HTTP server;
        // server.close() alone waits indefinitely for open Socket.IO connections.
        await new Promise((resolve) => io.close(() => resolve()));
    }
    await mongoose.connection.close();
    if (exitCode !== undefined) {
        process.exit(exitCode);
    }
}

async function startServer() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not configured");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    await new Promise((resolve, reject) => {
        const onError = (error) => {
            server.off("listening", onListening);
            reject(error);
        };
        const onListening = () => {
            server.off("error", onError);
            resolve();
        };

        server.once("error", onError);
        server.once("listening", onListening);
        server.listen(PORT);
    });

    console.log(`✅ Server successfully running on port ${PORT}`);
}

startServer().catch((error) => {
    console.error("❌ Unable to start server:", error.message);
    mongoose.disconnect().finally(() => process.exit(1));
});

process.on("unhandledRejection", (error) => {
    console.error("❌ Unhandled promise rejection:", error);
    shutdown("Unhandled promise rejection", 1).catch((shutdownError) => {
        console.error("❌ Shutdown failed:", shutdownError);
        process.exit(1);
    });
});

process.on("uncaughtException", (error) => {
    console.error("❌ Uncaught exception:", error);
    shutdown("Uncaught exception", 1).catch((shutdownError) => {
        console.error("❌ Shutdown failed:", shutdownError);
        process.exit(1);
    });
});

process.on("SIGINT", () => {
    shutdown("SIGINT").catch((error) => {
        console.error("❌ Shutdown failed:", error);
        process.exit(1);
    });
});
process.on("SIGTERM", () => {
    shutdown("SIGTERM").catch((error) => {
        console.error("❌ Shutdown failed:", error);
        process.exit(1);
    });
});