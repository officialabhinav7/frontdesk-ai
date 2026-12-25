import type { RequestHandler } from "express";

import { env } from "../config/env.js";

import { AppError } from "../utils/AppError.js";


// Determine the trusted frontend origin
const trustedOrigin = new URL(env.CLIENT_URL).origin;


// Protect browser-based endpoints against CSRF
export const requireTrustedOrigin: RequestHandler = (
    req,
    _res,
    next
) => {

    // Retrieve the request origin
    const origin = req.get("Origin");


    // Reject missing or untrusted origins
    if (!origin || origin !== trustedOrigin) {

        return next(
            new AppError(
                "Untrusted request origin",
                403,
                "INVALID_ORIGIN"
            )
        );

    }


    // Continue processing the request
    next();

};