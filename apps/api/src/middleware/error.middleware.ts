
import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

// Global error-handling middleware
export const errorHandler: ErrorRequestHandler = (
    err: unknown,
    _req,
    res,
    next
) => {

    // Delegate if the response has already started
    if (res.headersSent) {
        next(err);
        return;
    }

    // Handle known application errors
    if (err instanceof AppError) {

        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            code: err.code
        });

        return;
    }

    // Handle malformed JSON request bodies
    if (
        err instanceof SyntaxError &&
        "status" in err &&
        err.status === 400
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON request body",
            code: "INVALID_JSON"
        });

        return;
    }

    // Log unexpected errors with request context
_req.log.error(
    {
        errorType: err instanceof Error
            ? err.name
            : "UnknownError"
    },
    "Unexpected application error"
);

    // Never expose internal error details to clients
    res.status(500).json({
        success: false,
        message: "An unexpected error occurred",
        code: "INTERNAL_SERVER_ERROR"
    });
};
