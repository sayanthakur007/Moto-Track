import { z } from "zod";
import { todayISO } from "./format";
import { parseNumber } from "./numbers";

// Fields hold exactly what was typed. These schemas turn that text into the values the database expects.

export const requiredText = (message: string) => z.string().trim().min(1, message);

export const optionalText = z.string().trim().transform((text) => text || null);

export const requiredNumber = (message: string) =>
  z.string().trim().min(1, message).refine((text) => parseNumber(text) > 0, "Enter a number above 0").transform(parseNumber);

/** Blank counts as 0. */
export const optionalAmount = z
  .string()
  .trim()
  .refine((text) => text === "" || parseNumber(text) >= 0, "Enter 0 or more")
  .transform((text) => (text === "" ? 0 : parseNumber(text)));

/** Blank counts as not set. */
export const optionalNumber = z
  .string()
  .trim()
  .refine((text) => text === "" || parseNumber(text) > 0, "Enter a number above 0")
  .transform((text) => (text === "" ? null : parseNumber(text)));

export const optionalDate = z.string().transform((date) => date || null);

/** For things that have already happened. */
export const pastDate = (message: string) =>
  z.string().min(1, message).refine((date) => date <= todayISO(), "This date is in the future");
