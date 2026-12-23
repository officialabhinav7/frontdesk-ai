import { User } from "./user.model.js";

import type { CreateUserInput } from "./user.types.js";


// Find a user using their email address
export const findUserByEmail = async (email: string) => {

    return User.findOne({ email }).exec();

};


// Find a user with their password hash
// Used specifically during login
export const findUserByEmailWithPassword = async (
    email: string
) => {

    return User.findOne({ email })
        .select("+passwordHash")
        .exec();

};


// Find a user using their unique ID
export const findUserById = async (userId: string) => {

    return User.findById(userId).exec();

};


// Create a new user in MongoDB
export const createUser = async (
    data: CreateUserInput
) => {

    return User.create({
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash
    });

};