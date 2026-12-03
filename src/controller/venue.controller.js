
import {
    addVenue,
    findVenue,
    findVenueById,
    updateVenue,
    deleteVenue
} from "../model/venue.model.js";

import {
    successResponse,
    errorResponse
} from "../utils/response.js";

// CREATE VENUE
export const createVenueController = async (req, res) => {
    try {
        const { name, address } = req.body;

        if (!name || !address) {
            return errorResponse(res, 400, "All fields are required");
        }

        const payload = { name, address };

        const result = await addVenue(payload);

        return successResponse(res, 201, "Venue created successfully", result);

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// GET ALL VENUES
export const getVenuesController = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.max(1, Number(req.query.limit) || 10);

        const result = await findVenue(page, limit);

        return successResponse(res, 200, "Venues retrieved successfully", result);

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// GET VENUE BY ID
export const getVenueByIDController = async (req, res) => {
    try {
        const { id } = req.params;

        const venue = await findVenueById(id);

        if (!venue) {
            return errorResponse(res, 404, "Venue not found");
        }

        return successResponse(res, 200, "Venue retrieved successfully", venue);

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// UPDATE VENUE
export const updateVenueController = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address } = req.body;

        const payload = {};

        if (name !== undefined) payload.name = name;
        if (address !== undefined) payload.address = address;

        if (Object.keys(payload).length === 0) {
            return errorResponse(res, 400, "No data provided for update");
        }

        const updated = await updateVenue(id, payload);

        if (!updated) {
            return errorResponse(res, 404, "Venue not found");
        }

        return successResponse(res, 200, "Venue updated successfully", updated);

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};

// DELETE VENUE
export const deleteVenueController = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await deleteVenue(id);

        if (!deleted) {
            return errorResponse(res, 404, "Venue not found");
        }

        return successResponse(res, 200, "Venue deleted successfully");

    } catch (error) {
        console.log(error);
        return errorResponse(res, 500, error.message);
    }
};
