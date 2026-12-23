import {
    randomBytes,
    randomUUID,
    createHash,
    timingSafeEqual
} from "node:crypto";

// Number of random bytes used in the token
const REFRESH_TOKEN_BYTES = 32;

// Validate UUID v4 format
const SESSION_ID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Validate the random secret format
const SECRET_PATTERN = /^[0-9a-f]{64}$/;

// Structure of a parsed refresh token
export interface ParsedRefreshToken {

    sessionId: string;

    secret: string;

}

// Generate a unique session identifier
export const generateSessionId = (): string => {

    return randomUUID();

};

// Generate a secure refresh token
export const generateRefreshToken = (
    sessionId: string
): string => {

    if (!SESSION_ID_PATTERN.test(sessionId)) {

        throw new Error("Invalid session identifier");

    }

    const secret = randomBytes(
        REFRESH_TOKEN_BYTES
    ).toString("hex");

    return `${sessionId}.${secret}`;

};

// Extract and validate token components
export const parseRefreshToken = (
    token: string
): ParsedRefreshToken | null => {

    if (token.length !== 101) {

        return null;

    }

    const [sessionId, secret] = token.split(".");

    if (
        !sessionId ||
        !secret ||
        !SESSION_ID_PATTERN.test(sessionId) ||
        !SECRET_PATTERN.test(secret)
    ) {

        return null;

    }

    return {
        sessionId,
        secret
    };

};

// Hash the complete refresh token
export const hashRefreshToken = (
    token: string
): string => {

    return createHash("sha256")
        .update(token, "utf8")
        .digest("hex");

};

// Compare token against its stored hash
export const verifyRefreshToken = (
    token: string,
    storedHash: string
): boolean => {

    if (
        !parseRefreshToken(token) ||
        !SECRET_PATTERN.test(storedHash)
    ) {

        return false;

    }

    const incomingHash = hashRefreshToken(token);

    return timingSafeEqual(
        Buffer.from(incomingHash, "hex"),
        Buffer.from(storedHash, "hex")
    );

};