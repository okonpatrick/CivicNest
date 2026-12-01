import { describe, expect, it } from "vitest";
import {
  missedBinCollectionContexts,
  missedBinReportCategories,
  missedBinRequestFixtures,
  type MissedBinFixtureName,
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

describe("missed-bin synthetic fixture library", () => {
  it("provides each lifecycle state with fixed safe values", () => {
    for (const [name, status] of Object.entries(expectedStates)) {
      expect(
        missedBinRequestFixtures[name as MissedBinFixtureName].state.status,
      ).toBe(status);
    }

    expect(missedBinRequestFixtures.empty.requestHistory).toEqual([]);
    expect(missedBinRequestFixtures.empty.formValues).toEqual({
      location: "",
      collectionDate: "",
      reportCategory: "",
      collectionContext: "",
    });
    expect("optionalDetails" in missedBinRequestFixtures.draft.formValues).toBe(
      false,
    );
    expect(missedBinRequestFixtures.invalid.validationErrors).toHaveLength(2);
    expect(missedBinRequestFixtures.loading.state).toMatchObject({
      status: "submitting",
      correlationId: "SYNTHETIC-DEMO-CORRELATION-RESIDENT-0001",
    });
    expect(missedBinRequestFixtures.failure.state).toMatchObject({
      status: "failure",
      failureClass: "service-unavailable",
      recoveryAction: "retry-same-action",
    });
    expect(
      missedBinRequestFixtures.success.confirmationDetails?.reference,
    ).toBe("DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001");
    expect(missedBinRequestFixtures.recovered.state).toMatchObject({
      status: "recovered",
      recoveryMethod: "retry",
    });
  });

  it("includes readable report choices and only conspicuously synthetic values", () => {
    expect(missedBinReportCategories).toHaveLength(2);
    expect(
      missedBinReportCategories.some((category) => category.label.length > 80),
    ).toBe(true);
    expect(missedBinCollectionContexts).toHaveLength(2);
    expect(JSON.stringify(missedBinRequestFixtures)).not.toMatch(
      /https?:\/\/|@|password|credential|token/i,
    );
    expect(JSON.stringify(missedBinRequestFixtures)).toContain(
      "SYNTHETIC-DEMO",
    );
  });
});
