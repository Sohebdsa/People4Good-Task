import express from "express";
import authenticate from "../middleware/auth_middleware.js";
import authorize from "../middleware/role_middleware.js";

const router = express.Router();
router.get(
  "/admin",
  authenticate,
  authorize(["Admin"]),
  (req, res) => {
    res.json({
      message: "Welcome Admin",
      user: req.user,
    });
  },
);

router.get(
  "/employee",
  authenticate,
  authorize(["Employee"]),
  (req, res) => {
    res.json({
      message: "Welcome Employee",
      user: req.user,
    });
  },
);

export default router;
