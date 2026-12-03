
import express from "express";

import {
    createVenueController,
    getVenuesController,
    getVenueByIDController,
    updateVenueController,
    deleteVenueController
} from "../controller/venue.controller.js";

const router = express.Router();

// CREATE VENUE
router.post("/", createVenueController);

// GET ALL VENUES
router.get("/", getVenuesController);

// GET VENUE BY ID
router.get("/:id", getVenueByIDController);

// UPDATE VENUE
router.put("/:id", updateVenueController);

// DELETE VENUE
router.delete("/:id", deleteVenueController);

// Named Export
export const venueRouter = router;
