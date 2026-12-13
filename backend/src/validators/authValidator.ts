
import Joi from "joi";

export const phoneSchema = Joi.string().pattern(/^\+91[6-9]\d{9}$/).messages({
    "string.pattern.base": "Phone must be a valid Indian mobile number (+91XXXXXXXXXX).",
});

export const registerSchema = Joi.object({
    accountType: Joi.string()
        .valid("CUSTOMER", "VENDOR")
        .required(),

    fullName: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required(),

    email: Joi.string()
        .trim()
        .email()
        .lowercase()
        .required(),

    phone: phoneSchema.required(),

    businessName: Joi.when("accountType", {
        is: "VENDOR",
        then: Joi.string().trim().min(2).max(150).required(),
        otherwise: Joi.forbidden(),
    }),

    password: Joi.string()
        .min(8)
        .max(64)
        .required(),

    confirmPassword: Joi.string()
        .valid(Joi.ref("password"))
        .required()
        .messages({
            "any.only": "Passwords do not match.",
        }),
}).unknown(false);

export const verifyOtpSchema = Joi.object({
    registrationId: Joi.string().uuid().required(),
    otp: Joi.string().pattern(/^\d{4,6}$/).required().messages({
        "string.pattern.base": "OTP must be 4 to 6 digits.",
    }),
}).unknown(false);

export const loginSchema = Joi.object({
    accountType: Joi.string()
        .valid("CUSTOMER", "VENDOR", "ADMIN")
        .required(),

    identity: Joi.string()
        .trim()
        .required(),

    password: Joi.string()
        .required(),
}).unknown(false);
