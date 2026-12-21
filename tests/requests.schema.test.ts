import { describe, expect, it } from "vitest";
import { validateBody } from "@/lib/helpers/validation.helper";
import { AppError } from "@/lib/utils/error.util";
import { createRequestSchema } from "@/modules/requests/schema";

const validRequest = {
  title: "Fix login",
  priority: 1,
  skill: "api",
  effortPoints: 3,
};

const getError = (body: unknown) => {
  try {
    validateBody(createRequestSchema, body);
  } catch (error) {
    return error as AppError;
  }
  throw new Error("Expected validation to fail");
};

describe("createRequestSchema", () => {
  it("accepts a valid request", () => {
    expect(validateBody(createRequestSchema, validRequest)).toEqual(
      validRequest,
    );
  });

  it("trims the title", () => {
    const value = validateBody(createRequestSchema, {
      ...validRequest,
      title: "  Fix login  ",
    });
    expect(value).toMatchObject({ title: "Fix login" });
  });

  it("accepts titles of 3 and 120 characters", () => {
    expect(() =>
      validateBody(createRequestSchema, { ...validRequest, title: "abc" }),
    ).not.toThrow();
    expect(() =>
      validateBody(createRequestSchema, {
        ...validRequest,
        title: "a".repeat(120),
      }),
    ).not.toThrow();
  });

  it.each([
    ["too short", "ab"],
    ["too long", "a".repeat(121)],
    ["only spaces", "     "],
    ["short after trim", "  ok  "],
  ])("rejects a title that is %s", (_, title) => {
    expect(getError({ ...validRequest, title }).status).toBe(422);
  });

  it.each([0, 4, 1.5, "1"])("rejects priority %s", (priority) => {
    expect(getError({ ...validRequest, priority }).status).toBe(422);
  });

  it("rejects an unknown skill", () => {
    expect(getError({ ...validRequest, skill: "devops" }).status).toBe(422);
  });

  it.each([0, 6, 2.5, "2"])("rejects effortPoints %s", (effortPoints) => {
    expect(getError({ ...validRequest, effortPoints }).status).toBe(422);
  });

  it("rejects a missing field and names it", () => {
    const error = getError({ title: "Fix login", priority: 1, effortPoints: 3 });

    expect(error.status).toBe(422);
    expect(error.data).toContain("skill");
  });

  it("rejects unknown fields", () => {
    expect(getError({ ...validRequest, agentId: "A1" }).status).toBe(422);
  });

  it("rejects a body that is not an object", () => {
    expect(getError(["not", "an", "object"]).status).toBe(422);
  });
});
