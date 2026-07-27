import express from "express";
import { register, login, logout} from "../controllers/auth_controller.js";
import validate from "../middleware/validate_middleware.js";
import authenticate from "../middleware/auth_middleware.js";

import { getCurrentUser } from "../controllers/users_controllers.js";

const router = express.Router();

router.post("/register", validate, register);
router.post("/login", login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout",logout,);

export default router;
