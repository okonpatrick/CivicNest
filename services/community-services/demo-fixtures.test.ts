import { describe, expect, it } from "vitest";
import {
  facilityAccessAvailabilityFixtures,
  facilityAccessRequestFixtures,
  type FacilityAccessFixtureName,
} from "./demo-fixtures";

const expectedStates = {
  empty: "initial",
  draft: "draft",
  invalid: "invalid",
  loading: "submitting",
  success: "success",
  failure: "failure",
  recovered: "recovered",
} as const;

describe("facility access synthetic fixture library", () => {
  it("provides each lifecycle state using facility-owned fields", () => {
    for (const [name, status] of Object.entries(expectedStates)) {
      expect(
        facilityAccessRequestFixtures[name as FacilityAccessFixtureName].state
          .status,
      ).toBe(status);
    }

    expect(facilityAccessRequestFixtures.empty.facilityHistory).toEqual([]);
    expect(
      "optionalAccessNote" in facilityAccessRequestFixtures.draft.requestValues,
    ).toBe(false);
    expect(facilityAccessRequestFixtures.invalid.validationErrors).toHaveLength(
      3,
    );
    expect(
      facilityAccessRequestFixtures.draft.requestValues.visitPurpose.length,
    ).toBeGreaterThan(50);
    expect(facilityAccessRequestFixtures.failure.state).toMatchObject({
      status: "failure",
      recoveryAction: "retry-same-action",
    });
    expect(JSON.stringify(facilityAccessRequestFixtures)).toContain(
      "SYNTHETIC-DEMO-CORRELATION-FACILITY",
    );
    expect(facilityAccessRequestFixtures.success.confirmationReference).toBe(
      "DEMO-ONLY-NOT-A-BOOKING-FACILITY-0001",
    );
    expect(facilityAccessRequestFixtures.recovered.state).toMatchObject({
      status: "recovered",
      recoveryMethod: "retry",
    });
    expect(facilityAccessAvailabilityFixtures.available).toMatchObject({
      outcome: "available",
      facilityChoice: "learning-hall",
      requestedDate: "2026-04-15",
    });
    expect(facilityAccessAvailabilityFixtures.unavailable).toMatchObject({
      outcome: "unavailable",
      facilityChoice: "garden-room",
      requestedDate: "2026-04-15",
    });
    expect(
      facilityAccessAvailabilityFixtures.unavailable.residentMessage,
    ).toMatch(/choose another date or facility/i);
    expect(JSON.stringify(facilityAccessRequestFixtures)).not.toMatch(
      /https?:\/\/|@|password|credential|token/i,
    );
    expect(JSON.stringify(facilityAccessRequestFixtures)).not.toMatch(
      /missed.bin|collection.context|street.label/i,
    );
  });
});
