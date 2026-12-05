
import express from "express";

import {
    createEventController,
    getEventsController,
    getEventByIDController,
    updateEventController,
    deleteEventController
} from "../controller/events.controller.js";

const router = express.Router();

router.post("/", createEventController);
router.get("/", getEventsController);
router.get("/:id", getEventByIDController);
router.put("/:id", updateEventController);
router.delete("/:id", deleteEventController);

// Named Export
export const eventRouter = router;
