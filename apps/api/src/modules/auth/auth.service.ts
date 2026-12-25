import type { RegisterInput, LoginInput } from "./auth.validation.js";
import {
    createUserSession, refreshUserSession,logoutUserSession
} from "../sessions/session.service.js";
import {
    findUserByEmail, findUserById,
    findUserByEmailWithPassword,
    createUser
} from "../users/user.repository.js";

import { hashPassword, verifyPassword } from "../../utils/password.js";

import { AppError } from "../../utils/AppError.js";


// Register a new user
export const registerUser = async (
    data: RegisterInput
) => {

    // Extract validated user information
    const { name, email, password } = data;

    // Check whether the email already exists
    const existingUser = await findUserByEmail(email);

    if (existingUser) {

        throw new AppError(
            "Unable to register with this email",
            409,
            "REGISTRATION_CONFLICT"
        );

    }

    // Convert password into a secure hash
    const passwordHash = await hashPassword(password);

    try {

        // Store the user in MongoDB
        const user = await createUser({
            name,
            email,
            passwordHash
        });

        // Return only safe user information
        return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            status: user.status,
            emailVerifiedAt: user.emailVerifiedAt,
            createdAt: user.createdAt
        };

    } catch (error) {

        // Handle duplicate email database errors
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000
        ) {

            throw new AppError(
                "Unable to register with this email",
                409,
                "REGISTRATION_CONFLICT"
            );

        }

        // Forward unexpected errors
        throw error;
    }
};

export const loginUser = async (
    data: LoginInput
) => {

    // Extract email and password
    const { email, password } = data;


    // Find user in MongoDB
    const user =
        await findUserByEmailWithPassword(email);


    // Check whether user exists
    if (!user) {

        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS"
        );

    }


    // Verify password
    const isPasswordValid =
        await verifyPassword(
            user.passwordHash,
            password
        );


    if (!isPasswordValid) {

        throw new AppError(
            "Invalid email or password",
            401,
            "INVALID_CREDENTIALS"
        );

    }


    // Check account status
    if (user.status !== "active") {

        throw new AppError(
            "Account is not active",
            403,
            "ACCOUNT_INACTIVE"
        );

    }


    // Create authenticated session
    const tokens = await createUserSession({

        userId: user._id.toString()

    });


    // Return authentication result internally
    return {

        accessToken: tokens.accessToken,

        refreshToken: tokens.refreshToken,

        sessionId: tokens.sessionId,

        expiresAt: tokens.expiresAt,

        user: {

            id: user._id.toString(),

            name: user.name,

            email: user.email,

            status: user.status,

            emailVerifiedAt: user.emailVerifiedAt,

            createdAt: user.createdAt

        }

    };

};
// Refresh authentication tokens
export const refreshAuth = async (
    refreshToken: string
) => {

    return refreshUserSession(refreshToken);

};

// Logout authenticated user
export const logoutUser = async (
    refreshToken: string
): Promise<void> => {

    await logoutUserSession(refreshToken);

};
// Retrieve currently authenticated user
export const getCurrentUser = async (
    userId: string
) => {

    // Retrieve user from MongoDB
    const user = await findUserById(userId);


    // Verify user exists
    if (!user) {

        throw new AppError(
            "User account no longer exists",
            401,
            "USER_NOT_FOUND"
        );

    }


    // Verify account status
    if (user.status !== "active") {

        throw new AppError(
            "User account is not active",
            403,
            "ACCOUNT_INACTIVE"
        );

    }


    // Return only safe user information
    return {

        id: user._id.toString(),

        name: user.name,

        email: user.email,

        status: user.status,

        emailVerifiedAt: user.emailVerifiedAt,

        createdAt: user.createdAt

    };

};