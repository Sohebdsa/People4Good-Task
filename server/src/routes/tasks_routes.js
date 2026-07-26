import express from 'express'
import {createTask,getTasks,updateTasks} from '../controllers/task_controller.js'

import authenticate from "../middleware/auth_middleware.js";
import authorize from "../middleware/role_middleware.js";


const router=express.Router();

router.post("/",authenticate,authorize(["Admin"]),createTask)

router.get("/",authenticate,getTasks)

router.patch("/:id/status",authenticate,authorize(["Employee"]),updateTasks)

export default router;