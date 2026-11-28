import {
    createVenue,
    getAllVenue,
    updateVenue,
    deleteVenue
} from "../model/venue.model.js";

export const createVenueController = async (req, res) => {
    try {
        const { name, address } = req.body;

        if (!name || !address) {
            return res.status(400).json({
                success: false,
                message: "name and address are required"
            });
        }

        const venue = await createVenue({ name, address });

        res.status(201).json({
            success: true,
            message: "Venue created successfully",
            data: venue
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getVenueController = async (req, res) => {
    try {
        const venues = await getAllVenue();
        res.status(200).json({
            success: true,
            data: venues
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateVenueController = async (req, res) => {
    try {
        const { name, address } = req.body;

        const venue = await updateVenue(req.params.id, {
            name,
            address
        });

        res.status(200).json({
            success: true,
            message: "Venue updated successfully",
            data: venue
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteVenueController = async (req, res) => {
    try {
        await deleteVenue(req.params.id);

        res.status(200).json({
            success: true,
            message: "Venue deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};