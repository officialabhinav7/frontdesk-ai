
import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

// Connect the application to MongoDB
export const connectDatabase = async (): Promise<void> => {

    // Establish a database connection
    await mongoose.connect(env.MONGODB_URI, {

        // Maximum connections in the connection pool
        maxPoolSize: 10,

        // Minimum connections in the pool
        minPoolSize: 0,

        // Maximum time to find an available MongoDB server
        serverSelectionTimeoutMS: 5000,

        // Maximum time to establish a connection
        connectTimeoutMS: 10000
    });

    // Log successful database connection
    logger.info(
        "MongoDB connected successfully"
    );
};

// Close database connections safely
export const disconnectDatabase = async (): Promise<void> => {

    await mongoose.disconnect();

    logger.info("MongoDB disconnected successfully");
};
