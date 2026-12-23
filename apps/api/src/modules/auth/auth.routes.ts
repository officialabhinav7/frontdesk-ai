import { Router } from "express";

import type { RequestHandler } from "express";

import {
    registerController,
    loginController,
    refreshController,
    logoutController
} from "./auth.controller.js";

import {
    registerSchema,
    loginSchema
} from "./auth.validation.js";

import {
    validateBody
} from "../../middleware/validate.middleware.js";

import { env } from "../../config/env.js";

import { AppError } from "../../utils/AppError.js";


// Create authentication router
const router = Router();


// Trusted origin middleware
const requireTrustedOrigin: RequestHandler = (
    req,
    _res,
    next
) => {

    if (
        req.get("Origin") !==
        new URL(env.CLIENT_URL).origin
    ) {

        return next(new AppError(
            "Untrusted request origin",
            403,
            "INVALID_ORIGIN"
        ));

    }

    next();

};


// Registration endpoint
router.post(
    "/register",
    validateBody(registerSchema),
    registerController
);


// Login endpoint
router.post(
    "/login",
    validateBody(loginSchema),
    loginController
);


// Refresh endpoint
router.post(
    "/refresh",
    requireTrustedOrigin,
    refreshController
);


// Logout endpoint
router.post(
    "/logout",
    requireTrustedOrigin,
    logoutController
);


export default router;