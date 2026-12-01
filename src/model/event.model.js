import crypto from "node:crypto";
import { db } from "../config/dbConnection.js";

const allowedFields = ["name", "venue_id", "date", "start_time", "status", "image"];

export const createEvent = async (payload) => {
    const { name, venueID, date, startTime, status = "upcoming", image = null } = payload;
    if (!name || !venueID || !date || !startTime) {
        throw new Error("name, venueID, date and startTime are required");
    }

    const id = crypto.randomUUID();
    const eventData = {
        id,
        name: name.trim(),
        venue_id: venueID,
        date,
        start_time: startTime,
        status,
        image
    };

    await db("events").insert(eventData);
    return db("events").select("*").where({ id }).first();
};

export const getEvent = async (page = 1, limit = 10, filters = {}) => {
    const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * pageLimit;

    const applyFilters = (query) => {
        if (filters.search) query.where("events.name", "like", `%${filters.search}%`);
        if (filters.status) query.where("events.status", filters.status);
        if (filters.venueID) query.where("events.venue_id", filters.venueID);
        if (filters.dateFrom) query.where("events.date", ">=", filters.dateFrom);
        if (filters.dateTo) query.where("events.date", "<=", filters.dateTo);
        return query;
    };

    const rowsQuery = applyFilters(db("events").leftJoin("venue", "events.venue_id", "venue.id")
        .select("events.*", "venue.name as venue_name", "venue.address as venue_address"));
    const countQuery = applyFilters(db("events").count({ total: "events.id" }));
    const [events, countRows] = await Promise.all([
        rowsQuery.orderBy("events.date", "asc").limit(pageLimit).offset(offset),
        countQuery
    ]);
    const totalRows = Number(countRows[0]?.total || 0);

    return {
        events,
        pagination: {
            totalRows,
            totalPages: Math.ceil(totalRows / pageLimit),
            currentPage,
            limit: pageLimit
        }
    };
};

export const getEventByID = async (eventId) => db("events")
    .leftJoin("venue", "events.venue_id", "venue.id")
    .select("events.*", "venue.name as venue_name", "venue.address as venue_address")
    .where("events.id", eventId).first();
export const updateEvent = async (eventId, payload) => {
    const updateData = Object.fromEntries(
        Object.entries(payload).filter(([key, value]) => allowedFields.includes(key) && value !== undefined)
    );
    if (!Object.keys(updateData).length) return getEventByID(eventId);
    const affected = await db("events").where({ id: eventId }).update(updateData);
    if (!affected) return null;
    return getEventByID(eventId);
};

export const deleteEvent = async (eventId) => db("events").where({ id: eventId }).del();
