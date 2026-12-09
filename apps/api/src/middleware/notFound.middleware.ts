
import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

// Handle requests to undefined API endpoints
export const notFoundHandler: RequestHandler = (
    _req,
    _res,
    next
) => {

    // Forward the error to global error middleware
    next(
        new AppError(
            "Requested endpoint not found",
            404,
            "ROUTE_NOT_FOUND"
        )
    );
};
 