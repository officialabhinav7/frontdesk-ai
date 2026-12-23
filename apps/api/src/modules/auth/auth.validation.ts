import { z } from "zod";

// Registration request validation
export const registerSchema = z.strictObject({

    name: z.string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(100, "Name cannot exceed 100 characters"),

    email: z.string()
        .trim()
        .toLowerCase()
        .max(254, "Email is too long")
        .pipe(z.email("Invalid email address")),

    password: z.string()
        .min(15, "Password must contain at least 15 characters")
        .max(128, "Password cannot exceed 128 characters")

});

// Automatically generate a TypeScript type
export type RegisterInput = z.infer<typeof registerSchema>;

// Login request validation
export const loginSchema = z.strictObject({

    email: z.string()
        .trim()
        .toLowerCase()
        .max(254, "Email is too long")
        .pipe(z.email("Invalid email address")),

    password: z.string()
        .min(1, "Password is required")
        .max(128, "Password is too long")

});


// Generate TypeScript type
export type LoginInput = z.infer<typeof loginSchema>;