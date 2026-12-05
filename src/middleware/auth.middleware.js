import jwt from "jsonwebtoken";
import { errorResponse } from "../utils/response.js";
import { verifyJWTToken } from "../utils/jwtTokenService.js";


export const verifyToken = async (req,res,next) =>{
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return errorResponse(res,401,"Unauthorize : Missing or invalid token");
    }
    const token = authHeader.split(" ")[1];
    try {
        const decode = verifyJWTToken(token);
        if(!decode?.id){
            return errorResponse(res,401,"Unauthorize: Invalid user token");
        }
        req.user = {
            userId: decode.id,
            role: decode.role
        }
        next();
    } catch (error) {
        return errorResponse(res,401,"Unauthorize : Token expired or invalid");
    }
}

export const requireRole = (...allowedRole) =>{
    return (req,res,next) =>{
        if (!req.user) {
            return errorResponse(res, 401, "Unauthorized");
        }
        if (!allowedRole.includes(req.user.role)) {
            return errorResponse(res, 403, "Forbidden: Insufficient permissions");
        }
        next()
    }

}