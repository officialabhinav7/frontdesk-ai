// Possible account statuses
export type UserStatus =
    | "active"
    | "inactive"
    | "suspended";

// Structure of a user
export interface IUser {

    name: string;

    email: string;

    passwordHash: string;

    status: UserStatus;

    emailVerifiedAt: Date | null;

    createdAt: Date;

    updatedAt: Date;
}

// Data required to create a new user
export interface CreateUserInput {
    name: string;
    email: string;
    passwordHash: string;
}