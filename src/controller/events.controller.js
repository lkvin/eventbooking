import { createEvent, getEvent, getEventByID, updateEvent, deleteEvent } from "../model/event.model.js";
import { successResponse, errorResponse } from "../utils/response.js";

const getPayload = (body = {}, file) => ({
    name: body.name,
    venueID: body.venueID,
    date: body.date,
    startTime: body.startTime,
    status: body.status,
    ...(file ? { image: `/uploads/events/${file.filename}` } : {})
});

export const createEventController = async (req, res) => {
    try {
        console.log("BODY:", req.body);
        console.log("FILE:", req.file);

        const payload = getPayload(req.body, req.file);

        console.log("PAYLOAD:", payload);

        const event = await createEvent(payload);

        return successResponse(
            res, 201, "Event created successfully", event
        );

    } catch (error) {
        console.log("ERROR:", error.message);
        return errorResponse(res, 400, error.message);
    }
};

export const getEventsController = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, status, venueID, dateFrom, dateTo } = req.query;
        const result = await getEvent(page, limit, { search, status, venueID, dateFrom, dateTo });
        return successResponse(res, 200, "Events retrieved successfully", result);
    } catch (error) {
        return errorResponse(res, 500, "Unable to retrieve events", error);
    }
};

export const getEventByIdController = async (req, res) => {
    try {
        const event = await getEventByID(req.params.id);
        if (!event) return errorResponse(res, 404, "Event not found");
        return successResponse(res, 200, "Event retrieved successfully", event);
    } catch (error) {
        return errorResponse(res, 500, "Unable to retrieve event", error);
    }
};

export const updateEventController = async (req, res) => {
    try {
        const payload = getPayload(req.body, req.file);
        const event = await updateEvent(req.params.id, payload);
        if (!event) return errorResponse(res, 404, "Event not found");
        return successResponse(res, 200, "Event updated successfully", event);
    } catch (error) {
        return errorResponse(res, 400, error.message);
    }
};

export const deleteEventController = async (req, res) => {
    try {
        const deleted = await deleteEvent(req.params.id);
        if (!deleted) return errorResponse(res, 404, "Event not found");
        return successResponse(res, 200, "Event deleted successfully");
    } catch (error) {
        return errorResponse(res, 500, "Unable to delete event", error);
    }
};
