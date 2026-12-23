import mongoose, { Schema } from "mongoose";

import type { IUser } from "./user.types.js";

// Define the MongoDB user schema
const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        passwordHash: {
            type: String,
            required: true,
            select: false
        },

        status: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active",
            required: true
        },

        emailVerifiedAt: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true,
        collection: "users"
    }
);

// Create the Mongoose model
export const User = mongoose.model<IUser>(
    "User",
    userSchema
);