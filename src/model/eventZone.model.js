
import { db } from "../config/dbConnection.js";
import { randomUUID } from "node:crypto";

// CREATE EVENT ZONE
export const addEventZone = async (zonePayload) => {
    const {
        event_id,
        zone,
        price,
        total_quan
    } = zonePayload;
    const id = randomUUID();
    await db("events_zone").insert({
        id,
        event_id,
        zone,
        price,
        total_quan
    });
    return await getEventZoneById(id);
};


// GET ALL EVENT ZONES
export const getAllEventZones = async () => {
    const rows = await db("events_zone as ez")
        .leftJoin("events as e", "ez.event_id", "e.id")
        .select(
            "ez.*",
            "e.name as event_name"
        )
        .orderBy("ez.created_at", "desc");

    return rows;
};


// GET EVENT ZONE BY ID
export const getEventZoneById = async (id) => {
    const row = await db("events_zone as ez")
        .leftJoin("events as e", "ez.event_id", "e.id")
        .select(
            "ez.*",
            "e.name as event_name"
        )
        .where("ez.id", id)
        .first();
    return row || null;
};


// GET ZONES BY EVENT ID
export const getZonesByEventId = async (event_id) => {
    return await db("events_zone")
        .where({ event_id })
        .orderBy("created_at", "desc");
};


// UPDATE EVENT ZONE
export const updateEventZone = async (id, zonePayload) => {
    const {
        event_id,
        zone,
        price,
        total_quan
    } = zonePayload;
    const affectedRows = await db("events_zone")
        .where("id", id)
        .update({
            event_id: event_id,
            zone: zone,
            price: Number(price),
            total_quan: Number(total_quan),
            updated_at: db.fn.now()
        });
    return affectedRows > 0;
};

// DELETE EVENT ZONE
export const deleteEventZone = async (id) => {
    const affectedRows = await db("events_zone")
        .where({ id })
        .del();
    return affectedRows > 0;
};
