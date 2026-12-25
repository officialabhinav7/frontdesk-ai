export {};

// Extend the existing Express Request interface
declare global {

    namespace Express {

        interface Request {

            // Authenticated user information
            auth?: {
                userId: string;
                sessionId: string;
            };

        }

    }

}