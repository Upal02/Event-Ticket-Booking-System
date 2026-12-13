import type { NextFunction, Request, Response } from "express";
import type Joi from "joi";

// Error carrying an HTTP status; handled by the global error handler.
export class HttpError extends Error {
    constructor(
        public status: number,
        message: string,
        public errors?: string[],
    ) {
        super(message);
    }
}

type RequestPart = "body" | "query" | "params";

// Validates and normalizes a request part with Joi.
export const validate =
    (schema: Joi.ObjectSchema, part: RequestPart = "body") =>
    (req: Request, res: Response, next: NextFunction): void => {
        const { error, value } = schema.validate(req[part], {
            abortEarly: false,
        });

        if (error) {
            res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: error.details.map((detail) => detail.message),
            });
            return;
        }

        if (part === "body") {
            req.body = value;
        } else {
            // Express 5 exposes req.query via a getter; store the parsed copy.
            res.locals[part] = value;
        }

        next();
    };

export const ok = (
    res: Response,
    data: unknown,
    message = "OK",
    status = 200,
): void => {
    res.status(status).json({ success: true, message, data });
};

// Reads a route parameter as a string (Express 5 types allow string[]).
export const param = (req: Request, name: string): string =>
    String(req.params[name] ?? "");
