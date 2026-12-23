import type { RequestHandler } from "express";

import type { ZodType } from "zod";

import { AppError } from "../utils/AppError.js";


// Reusable middleware for validating request bodies
export const validateBody = (
    schema: ZodType
): RequestHandler => {

    return (req, _res, next) => {

        // Validate incoming request data
        const result = schema.safeParse(req.body);

        // If validation fails
        if (!result.success) {

            const message = result.error.issues
                .map(issue => {

                    const field = issue.path.join(".");

                    return field
                        ? `${field}: ${issue.message}`
                        : issue.message;

                })
                .join("; ");

            return next(
                new AppError(
                    message,
                    400,
                    "VALIDATION_ERROR"
                )
            );
        }

        // Replace original body with validated data
        req.body = result.data;

        // Continue to the next middleware or controller
        next();
    };
};