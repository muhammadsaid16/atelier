import { describe, expect, it } from "vitest";
import type { CustomFieldDef } from "../db/schema";
import { buildCustomFieldSchema } from "./customFieldSchema";

describe("buildCustomFieldSchema", () => {
  it("requires a required checkbox to be checked", () => {
    const fields: CustomFieldDef[] = [{ id: "consent", key: "consent", label: "Consent", type: "checkbox", required: true, showInBooking: false }];
    const schema = buildCustomFieldSchema(fields);
    expect(schema.safeParse({ consent: false }).success).toBe(false);
    expect(schema.safeParse({ consent: true }).success).toBe(true);
  });

  it("rejects whitespace-only required text and trims valid text", () => {
    const fields: CustomFieldDef[] = [{ id: "goal", key: "goal", label: "Goal", type: "text", required: true, showInBooking: false }];
    const schema = buildCustomFieldSchema(fields);
    expect(schema.safeParse({ goal: "   " }).success).toBe(false);
    expect(schema.parse({ goal: "  strength  " })).toEqual({ goal: "strength" });
  });
});
