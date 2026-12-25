import type { RequestHandler } from "express";

import type {
    RegisterInput,
    LoginInput
} from "./auth.validation.js";



import {
    registerUser,
    loginUser,
    refreshAuth,
     logoutUser,
    getCurrentUser
    
} from "./auth.service.js";


import {
    getAuthContext
} from "../../utils/authContext.js";

import {
    REFRESH_COOKIE_NAME,
    setRefreshTokenCookie,
      clearRefreshTokenCookie
} from "../../config/cookie.js";

import { AppError } from "../../utils/AppError.js";


// Handle registration HTTP requests
export const registerController: RequestHandler<
    {},
    unknown,
    RegisterInput
> = async (req, res, next) => {

    try {

        // Call the registration service
        const user = await registerUser(req.body);

        // Send successful HTTP response
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });

    } catch (error) {

        // Forward errors to centralized error middleware
        next(error);

    }

};


// Handle login HTTP requests
export const loginController: RequestHandler<
    {},
    unknown,
    LoginInput
> = async (req, res, next) => {

    try {

        // Verify credentials and create session
        const result = await loginUser(req.body);

        // Prevent caching of authentication response
        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        // Store refresh token in HttpOnly cookie
        setRefreshTokenCookie(
            res,
            result.refreshToken,
            result.expiresAt
        );

        // Return public authentication data
        res.status(200).json({

            success: true,

            message: "Login successful",

            data: {

                accessToken: result.accessToken,

                sessionId: result.sessionId,

                expiresAt: result.expiresAt,

                user: result.user

            }

        });

    } catch (error) {

        next(error);

    }

};


// Handle refresh token HTTP requests
export const refreshController: RequestHandler =
    async (req, res, next) => {

    try {

        // Prevent caching of authentication response
        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        // Extract refresh token from browser cookie
        const refreshToken: unknown =
            req.cookies?.[REFRESH_COOKIE_NAME];

        // Validate refresh token
        if (
            typeof refreshToken !== "string" ||
            refreshToken.length === 0
        ) {

            throw new AppError(
                "Refresh token is required",
                401,
                "REFRESH_TOKEN_REQUIRED"
            );

        }

        // Generate new access and refresh tokens
        const result =
            await refreshAuth(refreshToken);

        // Replace old refresh cookie
        setRefreshTokenCookie(
            res,
            result.refreshToken,
            result.expiresAt
        );

        // Return new access token
        res.status(200).json({

            success: true,

            message: "Token refreshed successfully",

            data: {

                accessToken: result.accessToken,

                sessionId: result.sessionId,

                expiresAt: result.expiresAt

            }

        });

    } catch (error) {

        next(error);

    }

};
// Handle logout HTTP requests
export const logoutController: RequestHandler =
    async (req, res, next) => {

    try {

        res.setHeader("Cache-Control", "no-store");

        // Extract refresh token from cookie
        const refreshToken: unknown =
            req.cookies?.[REFRESH_COOKIE_NAME];

        // Revoke Redis session
        if (
            typeof refreshToken === "string" &&
            refreshToken.length > 0
        ) {

            await logoutUser(refreshToken);

        }

        // Remove browser cookie
        clearRefreshTokenCookie(res);

        // Send response
        res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {

        next(error);

    }

};
// Get currently authenticated user
export const getMeController: RequestHandler = async (
    req,
    res,
    next
) => {

    try {

        // Prevent caching of private user information
        res.setHeader(
            "Cache-Control",
            "no-store"
        );


        // Retrieve verified authentication context
        const { userId } = getAuthContext(req);


        // Retrieve current user information
        const user = await getCurrentUser(userId);


        // Send successful response
        res.status(200).json({

            success: true,

            message: "User retrieved successfully",

            data: {
                user
            }

        });

    } catch (error) {

        next(error);

    }

};