import { z } from "zod";
import type { CustomFieldDef } from "@/src/db/schema";

export function buildCustomFieldSchema(fields: CustomFieldDef[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) {
    let schema: z.ZodType;
    if (field.type === "number") {
      const numberSchema = z.preprocess((value) => value === "" || value === undefined ? undefined : Number(value), z.number({ error: `${field.label} must be a number` }));
      schema = field.required ? numberSchema : numberSchema.optional();
    } else if (field.type === "checkbox") {
      schema = field.required ? z.boolean().refine((checked) => checked, `${field.label} must be checked`) : z.boolean().optional();
    } else if (field.type === "select") {
      const options = field.options?.filter(Boolean) ?? [];
      const selectSchema = options.length ? z.enum(options as [string, ...string[]]) : z.string().min(1, `${field.label} needs at least one option`);
      schema = field.required ? selectSchema : z.union([selectSchema, z.literal("")]).optional();
    } else {
      const stringSchema = field.required ? z.string().trim().min(1, `${field.label} is required`) : z.union([z.string(), z.literal("")]).optional();
      schema = stringSchema;
    }
    shape[field.key] = schema;
  }
  return z.object(shape);
}
