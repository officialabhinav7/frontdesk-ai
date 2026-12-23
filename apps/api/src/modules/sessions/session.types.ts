import { z } from "zod";


// Define the structure of a Redis session
export const sessionSchema = z.strictObject({

    // Unique login session identifier
    sessionId: z.uuidv4(),

    // MongoDB user identifier
    userId: z.string().regex(/^[0-9a-f]{24}$/),

    // SHA-256 hash of refresh token
    refreshTokenHash: z.string().regex(/^[0-9a-f]{64}$/),

    // Session creation timestamp
    createdAt: z.number().int().positive(),

    // Absolute expiration timestamp
    expiresAt: z.number().int().positive(),

    // Most recent successful refresh timestamp
    lastUsedAt: z.number().int().positive(),

    // Number of successful refresh token rotations
    rotationCounter: z.number().int().nonnegative()

}).refine(

    (session) =>

        session.expiresAt > session.createdAt &&

        session.lastUsedAt >= session.createdAt &&

        session.lastUsedAt < session.expiresAt,

    {
        message: "Invalid session timestamps"
    }

);


// Infer the TypeScript type from the Zod schema
export type Session = z.infer<typeof sessionSchema>;


// Input required to create a new session
export interface CreateSessionInput {

    userId: string;

}


// Authentication result returned by session service
export interface SessionTokens {

    sessionId: string;

    accessToken: string;

    refreshToken: string;

    expiresAt: number;

}