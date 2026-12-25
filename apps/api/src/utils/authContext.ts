import type { Request } from "express";

import { AppError } from "./AppError.js";


// Retrieve verified authentication context
export const getAuthContext = (
    req: Request
): NonNullable<Request["auth"]> => {

    // Ensure authentication middleware has executed
    if (!req.auth) {

        throw new AppError(
            "Authentication is required",
            401,
            "AUTHENTICATION_REQUIRED"
        );

    }

    // Return verified user and session information
    return req.auth;

};