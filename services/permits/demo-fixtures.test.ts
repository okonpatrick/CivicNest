import { describe, expect, it } from "vitest";
import {
  permitAppointmentRequestFixtures,
  type PermitRequestFixtureName,
} from "./demo-fixtures.lifecycle";

const expectedStates = {
  empty: "initial",
  draft: "draft",
  invalid: "invalid",
  loading: "submitting",
  success: "success",
  failure: "failure",
  uncertain: "failure",
  recovered: "recovered",
} as const;

describe("permit appointment synthetic fixture library", () => {
  it("provides each lifecycle state without borrowing another service vocabulary", () => {
    for (const [name, status] of Object.entries(expectedStates)) {
      expect(
        permitAppointmentRequestFixtures[name as PermitRequestFixtureName].state
          .status,
      ).toBe(status);
    }

    expect(permitAppointmentRequestFixtures.empty.availableWindows).toEqual([]);
    expect(
      permitAppointmentRequestFixtures.draft.applicationValues.optionalNote,
    ).toMatch(/Fictional appointment details/);
    expect(
      permitAppointmentRequestFixtures.invalid.validationErrors,
    ).toHaveLength(2);
    expect(
      permitAppointmentRequestFixtures.draft.applicationValues.permitCategory,
    ).toBe("fictional-community-event");
    expect(JSON.stringify(permitAppointmentRequestFixtures)).not.toMatch(
      /missed.bin|collection.context|street.label/i,
    );
    expect(permitAppointmentRequestFixtures.failure.state).toMatchObject({
      status: "failure",
      recoveryAction: "retry-same-action",
    });
    expect(permitAppointmentRequestFixtures.uncertain.state).toMatchObject({
      status: "failure",
      failureClass: "outcome-uncertain",
      recoveryAction: "contact-service",
    });
    expect(JSON.stringify(permitAppointmentRequestFixtures)).toContain(
      "SYNTHETIC-DEMO-CORRELATION-PERMIT",
    );
    expect(
      permitAppointmentRequestFixtures.recovered.confirmationReference,
    ).toBe("DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001");
    expect(JSON.stringify(permitAppointmentRequestFixtures)).not.toMatch(
      /https?:\/\/|@|password|credential|token/i,
    );
  });
});
