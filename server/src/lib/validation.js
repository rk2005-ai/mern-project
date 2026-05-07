import { z } from "zod";

export const requiredTrimmedString = (maxLength) =>
  z.string().trim().min(1).max(maxLength);

export const optionalTrimmedString = (maxLength) =>
  z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return value;
      }

      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(maxLength).optional(),
  );

export function normalizeNullableText(value) {
  if (typeof value !== "string") {
    return value ?? null;
  }

  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}
