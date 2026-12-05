import jwt from "jsonwebtoken";

const jwt_secret = process.env.JWT_SECRET;

export const verifyJWTToken = (token) =>{
    const decoded = jwt.verify(token,jwt_secret);
    return decoded;
}

export const generateToken = (genTokenPayload) =>{
    return jwt.sign(genTokenPayload,jwt_secret,{expiresIn:"30d"})
}