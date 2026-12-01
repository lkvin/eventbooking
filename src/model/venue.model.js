import { db } from "../config/dbConnection.js";
import { v4 as uuidv4 } from "uuid";
export const createVenue = async (payload) => {
    const venue = {
        id: uuidv4(),
        ...payload
    };
    await db("venue").insert(venue);
    return venue;
};
export const getAllVenue = async () => {
    return await db("venue").select("*");
};

export const updateVenue = async (id, payload) => {
    await db("venue")
        .where({ id })
        .update(payload);

    return await db("venue")
        .where({ id })
        .first();
};
export const deleteVenue = async (id) => {
    return await db("venue")
        .where({ id })
        .del();
};