import express from "express";
import { getEmployees } from "../controllers/users_controllers.js";

import authenticate from "../middleware/auth_middleware.js";
import authorize from "../middleware/role_middleware.js";

const router = express.Router();

router.get("/employees", authenticate, authorize(["Admin"]), getEmployees);


export default router;
