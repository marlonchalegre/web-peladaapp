import { describe, expect, it } from "vitest";
import { resolveManagementSection } from "./managementSections";

describe("resolveManagementSection", () => {
  it("opens the section asked for in the URL", () => {
    expect(resolveManagementSection("finance", true).key).toBe("finance");
    expect(resolveManagementSection("substitutions", false).key).toBe(
      "substitutions",
    );
  });

  it("falls back to the members for unknown or admin-only sections", () => {
    expect(resolveManagementSection("nope", true).key).toBe("members");
    expect(resolveManagementSection(null, true).key).toBe("members");
    for (const key of ["finance", "waitlist", "ratings", "settings"])
      expect(resolveManagementSection(key, false).key).toBe("members");
  });
});
