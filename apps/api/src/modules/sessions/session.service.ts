import { env } from "../../config/env.js";

import {
    generateSessionId,
    generateRefreshToken,
    hashRefreshToken
} from "../../utils/refreshToken.js";

import {
    revokeSession
} from "./session.repository.js";
import {
    generateAccessToken
} from "../../utils/token.js";

import {
    createSession
} from "./session.repository.js";

import type {

    Session,

    CreateSessionInput,

    SessionTokens

} from "./session.types.js";
import {
    parseRefreshToken
} from "../../utils/refreshToken.js";

import {
    findSessionById,
    rotateSessionRefreshToken
} from "./session.repository.js";

import {
    findUserById
} from "../users/user.repository.js";

import {
    AppError
} from "../../utils/AppError.js";

// Create a new authenticated session
export const createUserSession = async (

    input: CreateSessionInput

): Promise<SessionTokens> => {

    // Extract authenticated user ID
    const { userId } = input;


    // Generate unique session identifier
    const sessionId = generateSessionId();


    // Generate secure refresh token
    const refreshToken =
        generateRefreshToken(sessionId);


    // Hash refresh token for Redis storage
    const refreshTokenHash =
        hashRefreshToken(refreshToken);


    // Calculate session timestamps
    const createdAt = Date.now();

    const expiresAt =
        createdAt +
        env.REFRESH_TOKEN_TTL_SECONDS * 1000;


    // Prepare session object
    const session: Session = {

        sessionId,

        userId,

        refreshTokenHash,

        createdAt,

        expiresAt,

        lastUsedAt: createdAt,

        rotationCounter: 0

    };


    // Generate access token
    const accessToken = generateAccessToken(

        userId,

        sessionId,

        expiresAt

    );


    // Persist session in Redis
    await createSession(session);


    // Return authentication tokens
    return {

        sessionId,

        accessToken,

        refreshToken,

        expiresAt

    };

};

// Refresh an existing authenticated session
export const refreshUserSession = async (

    refreshToken: string

): Promise<SessionTokens> => {

    // Extract session ID from refresh token
    const parsedToken =
        parseRefreshToken(refreshToken);


    if (!parsedToken) {

        throw new AppError(
            "Invalid refresh token",
            401,
            "INVALID_REFRESH_TOKEN"
        );

    }


    // Retrieve session from Redis
    const session = await findSessionById(
        parsedToken.sessionId
    );


    if (!session) {

        throw new AppError(
            "Session expired or invalid",
            401,
            "SESSION_INVALID"
        );

    }


    // Retrieve current user information
    const user = await findUserById(
        session.userId
    );


    // Verify account is still active
    if (!user || user.status !== "active") {

        throw new AppError(
            "Account is not active",
            401,
            "ACCOUNT_INACTIVE"
        );

    }


    // Hash incoming refresh token
    const incomingHash =
        hashRefreshToken(refreshToken);


    // Generate replacement refresh token
    const newRefreshToken =
        generateRefreshToken(session.sessionId);


    // Hash replacement token
    const newRefreshTokenHash =
        hashRefreshToken(newRefreshToken);


    // Ensure sufficient session lifetime
    if (session.expiresAt - Date.now() < 1000) {

        throw new AppError(
            "Session expired",
            401,
            "SESSION_EXPIRED"
        );

    }


    // Generate replacement access token
    const accessToken = generateAccessToken(

        session.userId,

        session.sessionId,

        session.expiresAt

    );


    // Atomically compare and rotate token
    const rotationResult =
        await rotateSessionRefreshToken(

            session.sessionId,

            incomingHash,

            newRefreshTokenHash

        );


    // Previously used refresh token
    if (rotationResult === "TOKEN_REUSED") {

        throw new AppError(
            "Refresh token has already been used",
            409,
            "REFRESH_TOKEN_REUSED"
        );

    }


    // Reject all other unsuccessful rotations
    if (rotationResult !== "ROTATED") {

        throw new AppError(
            "Invalid or expired refresh token",
            401,
            "INVALID_REFRESH_TOKEN"
        );

    }


    // Return new authentication tokens
    return {

        sessionId: session.sessionId,

        accessToken,

        refreshToken: newRefreshToken,

        expiresAt: session.expiresAt

    };

};

// Logout an existing authenticated session
export const logoutUserSession = async (

    refreshToken: string

): Promise<void> => {

    // Extract session ID
    const parsedToken =
        parseRefreshToken(refreshToken);


    // Invalid token: no authenticated session to revoke
    if (!parsedToken) {

        return;

    }


    // Retrieve session from Redis
    const session = await findSessionById(

        parsedToken.sessionId

    );


    // Session already expired or deleted
    if (!session) {

        return;

    }


    // Hash incoming refresh token
    const incomingHash =
        hashRefreshToken(refreshToken);


    // Verify and revoke session atomically
    const revoked = await revokeSession(

        session.sessionId,

        session.userId,

        incomingHash

    );


    // Token is no longer valid
    if (!revoked) {

        throw new AppError(

            "Unable to revoke session with this token",

            401,

            "INVALID_REFRESH_TOKEN"

        );

    }

};