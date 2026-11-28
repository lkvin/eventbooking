
import express from "express";


import {
    createEventController,
    getEventsController,
    getEventByIdController,
    updateEventController,
    deleteEventController
} from "../controller/events.controller.js";

import { eventImageUpload } from "../middleware/eventUpload.js";

const eventsRouter = express.Router();

eventsRouter.get("/", getEventsController);
eventsRouter.get("/:id", getEventByIdController);
eventsRouter.post("/", eventImageUpload, createEventController);
eventsRouter.put("/:id", eventImageUpload, updateEventController);
eventsRouter.delete("/:id", deleteEventController);

export { eventsRouter };
