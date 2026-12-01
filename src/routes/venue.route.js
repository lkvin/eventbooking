import express from "express";

import {
    createVenueController,
    getVenueController,
    updateVenueController,
    deleteVenueController
} from "../controller/venue.controller.js";

export const venueRouter = express.Router();
venueRouter.post("/", createVenueController);
venueRouter.get("/", getVenueController);
venueRouter.put("/:id", updateVenueController);
venueRouter.delete("/:id", deleteVenueController);