import type { RequestHandler } from "express";

import { AppError } from "../utils/AppError.js";

import {
    verifyAccessToken,
    type AccessTokenPayload
} from "../utils/token.js";

import {
    findSessionById
} from "../modules/sessions/session.repository.js";

import {
    findUserById
} from "../modules/users/user.repository.js";


// Extract access token from Authorization header
const extractBearerToken = (
    authorization: string | undefined
): string => {

    if (!authorization) {
        throw new AppError(
            "Access token is required",
            401,
            "ACCESS_TOKEN_REQUIRED"
        );
    }

    const match = /^Bearer ([^\s]+)$/i.exec(authorization);

    const token = match?.[1];

    if (!token) {
        throw new AppError(
            "Invalid authorization header",
            401,
            "INVALID_AUTHORIZATION_HEADER"
        );
    }

    return token;
};


// Authentication middleware
export const requireAuth: RequestHandler = async (
    req,
    _res,
    next
) => {

    try {

        // Step 1: Extract access token
        const accessToken = extractBearerToken(
            req.headers.authorization
        );


        // Step 2: Verify JWT
        let payload: AccessTokenPayload;

        try {

            payload = verifyAccessToken(accessToken);

        } catch {

            throw new AppError(
                "Invalid or expired access token",
                401,
                "INVALID_ACCESS_TOKEN"
            );

        }


        // Step 3: Retrieve session from Redis
        const session = await findSessionById(
            payload.sid
        );


        // Step 4: Verify session existence
        if (!session) {

            throw new AppError(
                "Session expired or revoked",
                401,
                "SESSION_INVALID"
            );

        }


        // Step 5: Verify session ownership
        if (session.userId !== payload.sub) {

            throw new AppError(
                "Invalid session ownership",
                401,
                "SESSION_USER_MISMATCH"
            );

        }


        // Step 6: Retrieve user from MongoDB
        const user = await findUserById(
            session.userId
        );


        // Step 7: Check whether user exists
        if (!user) {

            throw new AppError(
                "User account no longer exists",
                401,
                "USER_NOT_FOUND"
            );

        }


        // Step 8: Verify account status
        if (user.status !== "active") {

            throw new AppError(
                "User account is not active",
                403,
                "ACCOUNT_INACTIVE"
            );

        }


        // Step 9: Attach authenticated identity
        req.auth = {
            userId: payload.sub,
            sessionId: payload.sid
        };


        // Step 10: Continue request
        next();

    } catch (error) {

        next(error);

    }

};