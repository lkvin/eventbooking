import express from "express";
import {
    updateUserName,
    updateUserPhoneNumber,
    updateUserRole,
} from "../controller/user.controller.js";
import { requireRole, verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.put("/name",verifyToken, updateUserName);
router.put("/phone-number",verifyToken, updateUserPhoneNumber);
router.put("/:userId/role",verifyToken,requireRole("admin"), updateUserRole);

export default router;