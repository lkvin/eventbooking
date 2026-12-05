import {
    addVenue,
    findVenue,
    findVenueById,
    updateVenue,
    deleteVenue,
} from "../model/venue.model.js"; // Adjust path
import { successResponse, errorResponse } from "../utils/response.js"; // Adjust path

export const createVenueController = async (req, res) => {
    try {
        const { name, address } = req.body;

        if (!name || !address) {
            return errorResponse(res, 400, "Name and address are required");
        }

        const venue = await addVenue({ name: name.trim(), address: address.trim() });

        return successResponse(res, 201, "Venue created successfully", venue);
    } catch (error) {
        return errorResponse(res, 500, "Failed to create venue", error);
    }
};

export const getVenuesController = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

        const result = await findVenue(page, limit);

        return successResponse(res, 200, "Venues fetched successfully", {
            venues: result.venues,
            pagination: result.pagination,
        });
    } catch (error) {
        return errorResponse(res, 500, "Failed to fetch venues", error);
    }
};

export const getVenueByIdController = async (req, res) => {
    try {
        const { id } = req.params;
        const venue = await findVenueById(id);

        if (!venue) {
            return errorResponse(res, 404, "Venue not found");
        }

        return successResponse(res, 200, "Venue fetched successfully", venue);
    } catch (error) {
        return errorResponse(res, 500, "Failed to fetch venue", error);
    }
};

export const updateVenueController = async (req, res) => {
    try {
        const { id } = req.params;
        const allowedFields = ["name", "address"];
        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = typeof req.body[field] === "string"
                    ? req.body[field].trim()
                    : req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return errorResponse(res, 400, "Provide at least one valid field to update (name, address)");
        }

        const updatedVenue = await updateVenue(id, updateData);

        if (!updatedVenue) {
            return errorResponse(res, 404, "Venue not found");
        }

        return successResponse(res, 200, "Venue updated successfully", updatedVenue);
    } catch (error) {
        return errorResponse(res, 500, "Failed to update venue", error);
    }
};

export const deleteVenueController = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedRows = await deleteVenue(id);

        if (deletedRows === 0) {
            return errorResponse(res, 404, "Venue not found");
        }

        return successResponse(res, 200, "Venue deleted successfully");
    } catch (error) {
        return errorResponse(res, 500, "Failed to delete venue", error);
    }
};
