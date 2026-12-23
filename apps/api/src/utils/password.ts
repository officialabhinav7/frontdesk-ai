import argon2 from "argon2";

// Convert a plain-text password into a secure hash
export const hashPassword = async (
    password: string
): Promise<string> => {

    return argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1
    });

};


// Check whether a password matches a stored hash
export const verifyPassword = async (
    passwordHash: string,
    password: string
): Promise<boolean> => {

    return argon2.verify(passwordHash, password);

};