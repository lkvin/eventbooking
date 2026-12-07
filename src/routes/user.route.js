import express from "express";
import {
    updateUserName,
    updateUserPhoneNumber,
    updateUserRole,
} from "../controller/user.controller.js";

const router = express.Router();

router.put("/:userId/name", updateUserName);
router.put("/:userId/phone-number", updateUserPhoneNumber);
router.put("/:userId/role", updateUserRole);

export default router;