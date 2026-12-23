import type {
    CookieOptions,
    Response
} from "express";

import { env } from "./env.js";


// Refresh token cookie name
export const REFRESH_COOKIE_NAME = "refreshToken";


// Common cookie security configuration
const refreshCookieOptions: CookieOptions = {

    httpOnly: true,

    secure: env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/api/v1/auth"

};


// Store refresh token in browser cookie
export const setRefreshTokenCookie = (

    res: Response,

    refreshToken: string,

    expiresAt: number

): void => {

    // Calculate remaining session lifetime
    const maxAge = expiresAt - Date.now();


    // Reject expired sessions
    if (maxAge <= 0) {

        throw new Error("Session has expired");

    }


    // Send cookie to browser
    res.cookie(

        REFRESH_COOKIE_NAME,

        refreshToken,

        {

            ...refreshCookieOptions,

            maxAge

        }

    );

};


// Remove refresh token cookie
export const clearRefreshTokenCookie = (

    res: Response

): void => {

    res.clearCookie(

        REFRESH_COOKIE_NAME,

        refreshCookieOptions

    );

};