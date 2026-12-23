import jwt from "jsonwebtoken";

import { env } from "../config/env.js";


// Verified access token structure
export interface AccessTokenPayload {

    sub: string;

    sid: string;

    type: "access";

    iat: number;

    exp: number;

}


// Generate a new access token
export const generateAccessToken = (

    userId: string,

    sessionId: string,

    sessionExpiresAt: number

): string => {

    // Calculate remaining session lifetime
    const remainingSeconds = Math.floor(
        (sessionExpiresAt - Date.now()) / 1000
    );

    // Access token cannot outlive the session
    const expiresIn = Math.min(
        env.JWT_ACCESS_TTL_SECONDS,
        remainingSeconds
    );

    if (expiresIn <= 0) {

        throw new Error("Session has expired");

    }

    return jwt.sign(

        {
            type: "access",
            sid: sessionId
        },

        env.JWT_ACCESS_SECRET,

        {
            algorithm: "HS256",

            subject: userId,

            expiresIn,

            issuer: "frontdesk-ai",

            audience: "frontdesk-ai-api"
        }

    );

};


// Verify an existing access token
export const verifyAccessToken = (
    token: string
): AccessTokenPayload => {

    const decoded = jwt.verify(

        token,

        env.JWT_ACCESS_SECRET,

        {
            algorithms: ["HS256"],

            issuer: "frontdesk-ai",

            audience: "frontdesk-ai-api"
        }

    );

    if (

        typeof decoded === "string" ||

        typeof decoded.sub !== "string" ||

        decoded.sub.length === 0 ||

        typeof decoded.sid !== "string" ||

        decoded.sid.length === 0 ||

        decoded.type !== "access" ||

        typeof decoded.iat !== "number" ||

        typeof decoded.exp !== "number"

    ) {

        throw new Error(
            "Invalid access token payload"
        );

    }

    return {

        sub: decoded.sub,

        sid: decoded.sid,

        type: decoded.type,

        iat: decoded.iat,

        exp: decoded.exp

    };

};