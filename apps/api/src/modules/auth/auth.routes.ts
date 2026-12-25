import { Router } from "express";

import {
    registerController,
    loginController,
    refreshController,
    logoutController,
    getMeController
} from "./auth.controller.js";

import {
    registerSchema,
    loginSchema
} from "./auth.validation.js";

import {
    validateBody
} from "../../middleware/validate.middleware.js";

import {
    requireAuth
} from "../../middleware/auth.middleware.js";

import {
    requireTrustedOrigin
} from "../../middleware/csrf.middleware.js";

import {
    registerRateLimiter,
    loginRateLimiter,
    accountLoginRateLimiter,
    refreshRateLimiter,
    logoutRateLimiter
} from "../../middleware/rateLimit.middleware.js";


const router = Router();


// Registration
router.post(
    "/register",
    requireTrustedOrigin,
    registerRateLimiter,
    validateBody(registerSchema),
    registerController
);


// Login
router.post(
    "/login",
    requireTrustedOrigin,
    loginRateLimiter,
    validateBody(loginSchema),
    accountLoginRateLimiter,
    loginController
);


// Refresh access token
router.post(
    "/refresh",
    requireTrustedOrigin,
    refreshRateLimiter,
    refreshController
);


// Logout
router.post(
    "/logout",
    requireTrustedOrigin,
    logoutRateLimiter,
    logoutController
);


// Get current authenticated user
router.get(
    "/me",
    requireAuth,
    getMeController
);


export default router;