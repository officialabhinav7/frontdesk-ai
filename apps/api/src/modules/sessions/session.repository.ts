import { redisClient } from "../../config/redis.js";

import {
    sessionSchema,
    type Session
} from "./session.types.js";

import { AppError } from "../../utils/AppError.js";


// Generate the Redis key for a session
const getSessionKey = (
    sessionId: string
): string => {

    return `session:${sessionId}`;

};


// Generate the Redis key for a user's session index
const getUserSessionsKey = (
    userId: string
): string => {

    return `user:sessions:${userId}`;

};


// Store a new session
export const createSession = async (
    session: Session
): Promise<void> => {

    const validatedSession = sessionSchema.parse(session);

    const now = Date.now();

    if (validatedSession.expiresAt <= now) {

        throw new AppError(
            "Cannot create an expired session",
            500,
            "INVALID_SESSION_EXPIRATION"
        );

    }

    const sessionKey = getSessionKey(
        validatedSession.sessionId
    );

    const userSessionsKey = getUserSessionsKey(
        validatedSession.userId
    );

    await redisClient.multi()

        .set(
            sessionKey,
            JSON.stringify(validatedSession),
            {
                PXAT: validatedSession.expiresAt
            }
        )

        .zAdd(userSessionsKey, {
            score: validatedSession.expiresAt,
            value: validatedSession.sessionId
        })

        .zRemRangeByScore(
            userSessionsKey,
            "-inf",
            now
        )

        .pExpireAt(
            userSessionsKey,
            validatedSession.expiresAt,
            "GT"
        )

        .pExpireAt(
            userSessionsKey,
            validatedSession.expiresAt,
            "NX"
        )

        .exec();

};


// Find a session by its ID
export const findSessionById = async (
    sessionId: string
): Promise<Session | null> => {

    const sessionKey = getSessionKey(sessionId);

    const data = await redisClient.get(sessionKey);

    if (!data) {

        return null;

    }

    let parsedData: unknown;

    try {

        parsedData = JSON.parse(data);

    } catch {

        throw new AppError(
            "Invalid stored session data",
            500,
            "SESSION_DATA_INVALID"
        );

    }

    const result = sessionSchema.safeParse(parsedData);

    if (
        !result.success ||
        result.data.sessionId !== sessionId
    ) {

        throw new AppError(
            "Invalid stored session data",
            500,
            "SESSION_DATA_INVALID"
        );

    }

    if (result.data.expiresAt <= Date.now()) {

        return null;

    }

    return result.data;

};


// Delete an existing session
export const deleteSession = async (
    sessionId: string,
    userId: string
): Promise<void> => {

    await redisClient.multi()

        .del(getSessionKey(sessionId))

        .zRem(
            getUserSessionsKey(userId),
            sessionId
        )

        .exec();

};


// Retrieve non-expired session IDs for a user
export const findUserSessionIds = async (
    userId: string
): Promise<string[]> => {

    const key = getUserSessionsKey(userId);

    const now = Date.now();

    await redisClient.zRemRangeByScore(
        key,
        "-inf",
        now
    );

    return redisClient.zRange(key, 0, -1);

};

// Possible outcomes of refresh token rotation
export type RotateSessionResult =
    | "ROTATED"
    | "NOT_FOUND"
    | "TOKEN_MISMATCH"
    | "TOKEN_REUSED"
    | "EXPIRED";


// Atomic refresh token rotation script
const ROTATE_SESSION_SCRIPT = `

    local current = redis.call("GET", KEYS[1])

    if not current then
        return "NOT_FOUND"
    end

    local session = cjson.decode(current)

    local time = redis.call("TIME")

    local now =
        tonumber(time[1]) * 1000 +
        math.floor(tonumber(time[2]) / 1000)

    if session.expiresAt <= now then
        return "EXPIRED"
    end

    if session.refreshTokenHash ~= ARGV[1] then

        if redis.call("SISMEMBER", KEYS[2], ARGV[1]) == 1 then
            return "TOKEN_REUSED"
        end

        return "TOKEN_MISMATCH"

    end

    -- Remember the previously valid token hash
    redis.call("SADD", KEYS[2], ARGV[1])

    redis.call(
        "PEXPIREAT",
        KEYS[2],
        session.expiresAt
    )

    -- Replace the refresh token hash
    session.refreshTokenHash = ARGV[2]

    session.lastUsedAt = now

    session.rotationCounter =
        session.rotationCounter + 1

    -- Preserve original expiration
    redis.call(
        "SET",
        KEYS[1],
        cjson.encode(session),
        "PXAT",
        session.expiresAt
    )

    return "ROTATED"

`;


// Atomically rotate refresh token
export const rotateSessionRefreshToken = async (

    sessionId: string,

    expectedHash: string,

    newHash: string

): Promise<RotateSessionResult> => {

    const result = await redisClient.eval(

        ROTATE_SESSION_SCRIPT,

        {

            keys: [

                getSessionKey(sessionId),

                `session:used:${sessionId}`

            ],

            arguments: [

                expectedHash,

                newHash

            ]

        }

    );


    if (

        result === "ROTATED" ||

        result === "NOT_FOUND" ||

        result === "TOKEN_MISMATCH" ||

        result === "TOKEN_REUSED" ||

        result === "EXPIRED"

    ) {

        return result;

    }


    throw new AppError(

        "Unexpected session rotation result",

        500,

        "SESSION_ROTATION_ERROR"

    );

};

// Atomic session revocation script
const REVOKE_SESSION_SCRIPT = `

    local current = redis.call("GET", KEYS[1])

    if not current then
        return 0
    end

    local session = cjson.decode(current)

    -- Verify session ownership
    if session.userId ~= ARGV[1] then
        return 0
    end

    -- Verify current refresh token hash
    if session.refreshTokenHash ~= ARGV[2] then
        return 0
    end

    -- Delete current session
    redis.call("DEL", KEYS[1])

    -- Delete previously used refresh token hashes
    redis.call("DEL", KEYS[2])

    -- Remove session from user's session index
    redis.call("ZREM", KEYS[3], ARGV[3])

    return 1

`;


// Revoke an authenticated session
export const revokeSession = async (

    sessionId: string,

    userId: string,

    expectedHash: string

): Promise<boolean> => {

    const result = await redisClient.eval(

        REVOKE_SESSION_SCRIPT,

        {

            keys: [

                getSessionKey(sessionId),

                `session:used:${sessionId}`,

                getUserSessionsKey(userId)

            ],

            arguments: [

                userId,

                expectedHash,

                sessionId

            ]

        }

    );

    if (result === 1) {
        return true;
    }

    if (result === 0) {
        return false;
    }

    throw new AppError(
        "Unexpected session revocation result",
        500,
        "SESSION_REVOCATION_ERROR"
    );

};