import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import logger from './middleware/loggers.js'

import authRoutes from './routes/auth_routes.js'
import testRoutes  from './routes/test_routes.js'
import userRoutes from './routes/users_routes.js'
import taskRoutes from './routes/tasks_routes.js'
const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.use("/api/auth", authRoutes);
// app.use("/api", testRoutes)
app.use("/api/users", userRoutes)
app.use("/api/tasks",taskRoutes)


app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend Running",
  });
});
export default app;
