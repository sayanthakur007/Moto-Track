import { z } from "zod";
import { CONTACT_LIMITS } from "./constants";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name")
    .max(CONTACT_LIMITS.name, `Name must be ${CONTACT_LIMITS.name} characters or fewer`),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email")
    .max(CONTACT_LIMITS.email, `Email must be ${CONTACT_LIMITS.email} characters or fewer`)
    .email("Enter a valid email address"),
  message: z
    .string()
    .trim()
    .min(1, "Write a message")
    .max(CONTACT_LIMITS.message, `Message must be ${CONTACT_LIMITS.message} characters or fewer`),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
