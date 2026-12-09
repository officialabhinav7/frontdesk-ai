
// Custom error class for expected application errors
export class AppError extends Error {

    // HTTP status code
    public readonly statusCode: number;

    // Machine-readable error identifier
    public readonly code: string;

    constructor(
        message: string,
        statusCode: number = 500,
        code: string = "INTERNAL_SERVER_ERROR"
    ) {
        // Call the constructor of JavaScript's Error class
        super(message);

        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;

        // Capture the stack trace for debugging
        Error.captureStackTrace(this, AppError);
    }
}
