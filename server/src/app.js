import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from './routes/auth_routes.js'
import testRoutes  from './routes/test_routes.js'

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api", testRoutes)


app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend Running",
  });
});
export default app;
