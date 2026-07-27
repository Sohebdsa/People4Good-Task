import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import multer from "multer";

import logger from "./middleware/loggers.js";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth_routes.js";
import userRoutes from "./routes/users_routes.js";
import taskRoutes from "./routes/tasks_routes.js";

const app = express();

app.use(cors({
  origin:"http://localhost:5173",
  credentials:true
}));
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message: err.message,
    });
  }

  if (err) {
    return res.status(400).json({
      message: err.message,
    });
  }

  next();
});
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend Running",
  });
});
export default app;
