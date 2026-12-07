import { db } from "../config/dbConnection.js";

export const createUser = async (userPayload) => {
    const { name, phoneNumber, role } = userPayload;
    if (!name || !phoneNumber || !role) {
        throw new Error("All field required");
    }
    const uuid = crypto.randomUUID();
    const userData = {
        id: uuid,
        name: name,
        phone_number: phoneNumber,
    }
    if (role) {
        userData.role = role;
    }
    try {
        await db('users').insert(userData);

        const user = await db('users').select("*").where({ id: uuid }).first();
        return user;
    } catch (error) {
        throw new Error(error.message);
    }
}

export const findUserByPhoneNumber = async (phoneNumber) => {
    const userPhoneNumber = { phone_number: phoneNumber };
    try {
        const user = await db('users').where(userPhoneNumber).first();
        return user
    } catch (error) {
        throw new Error(error.message);
    }
}

export const changeUserName = async (changeNamePayload) => {
    const { userId, name } = changeNamePayload;
    if (!name) {
        const err = new Error("name is required");
        err.statusCode = 400;
        throw err;
    }

    const affectedRow = await db('users')
        .where({ id: userId })
        .update({ name: name });
    if (affectedRow == 0) {
        throw new Error("User not found");
    }
    const updatedUser = await db("users")
        .where({ id: userId }).first();
    return updatedUser;
}
export const changeUserPhoneNumber = async (changePhonePayload) => {
    const { userId, phoneNumber } = changePhonePayload;

    if (!userId || !phoneNumber) {
        const err = new Error("userId and phoneNumber are required");
        err.statusCode = 400;
        throw err;
    }

    const affectedRow = await db("users")
        .where({ id: userId })
        .update({ phone_number: phoneNumber });

    if (affectedRow === 0) {
        const err = new Error("User not found");
        err.statusCode = 404;
        throw err;
    }

    return await db("users").where({ id: userId }).first();
};

export const changeUserRole = async (changeRolePayload) => {
    const { userId, role } = changeRolePayload;
    const allowedRoles = ["customer", "admin", "staff"];

    if (!userId || !role) {
        const err = new Error("userId and role are required");
        err.statusCode = 400;
        throw err;
    }

    if (!allowedRoles.includes(role)) {
        const err = new Error("Invalid role");
        err.statusCode = 400;
        throw err;
    }

    const affectedRow = await db("users")
        .where({ id: userId })
        .update({ role });

    if (affectedRow === 0) {
        const err = new Error("User not found");
        err.statusCode = 404;
        throw err;
    }

    return await db("users").where({ id: userId }).first();
};