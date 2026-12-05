
import express from "express";

import {
    createEventController,
    getEventsController,
    getEventByIDController,
    updateEventController,
    deleteEventController
} from "../controller/events.controller.js";
import { requireRole, verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/",verifyToken,requireRole("admin","crew"), createEventController);
router.get("/", getEventsController);
router.get("/:id", getEventByIDController);
router.put("/:id",verifyToken,requireRole("admin","crew"), updateEventController);
router.delete("/:id",verifyToken,requireRole("admin","crew"), deleteEventController);

// Named Export
export const eventRouter = router;
