import express from 'express'
import {createTask,getTasks,updateTasks} from '../controllers/task_controller.js'

import authenticate from "../middleware/auth_middleware.js";
import authorize from "../middleware/role_middleware.js";
import upload from '../middleware/upload_middleware.js'


const router=express.Router();

router.post("/",authenticate,authorize(["Admin"]),upload.single("attachment"),createTask)

router.get("/",authenticate,getTasks)

router.patch("/:id/status",authenticate,authorize(["Employee"]),upload.single("attachment"),updateTasks)

export default router;