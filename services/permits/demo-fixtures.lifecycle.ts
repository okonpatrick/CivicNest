import type { RequestState } from "@civicnest/utils";
import {
  emptyPermitAppointmentValues,
  permitConfirmationReference,
  permitRequestIdentity,
  type PermitAppointmentValues,
  type PermitAvailabilityOption,
} from "./demo-fixtures";

interface PermitRequestFixture {
  readonly state: RequestState;
  readonly applicationValues: PermitAppointmentValues;
  readonly validationErrors: readonly string[];
  readonly availableWindows: readonly PermitAvailabilityOption[];
  readonly confirmationReference?: `DEMO-ONLY-NOT-A-BOOKING-${string}`;
  readonly residentContent?: {
    readonly empty?: { readonly title: string; readonly description: string };
    readonly loading?: string;
  };
}

export type PermitRequestFixtureName =
  | "empty"
  | "draft"
  | "invalid"
  | "loading"
  | "success"
  | "failure"
  | "uncertain"
  | "recovered";

const draftApplication: PermitAppointmentValues = {
  permitCategory: "fictional-community-event",
  preferredDate: "2026-04-15",
  optionalNote: "Fictional appointment details for demonstration only.",
};

const noAvailableWindows: readonly PermitAvailabilityOption[] = [];

const invalidErrors = [
  "Choose one of the listed fictional permit categories.",
  "Enter a valid preferred appointment date as YYYY-MM-DD.",
] as const;

export const permitAppointmentRequestFixtures = {
  empty: {
    state: { status: "initial" },
    applicationValues: emptyPermitAppointmentValues,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    residentContent: {
      empty: {
        title: "No sample appointment windows",
        description:
          "Search for sample appointment windows to see fictional availability.",
      },
    },
  },
  draft: {
    state: { status: "draft" },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
  },
  invalid: {
    state: {
      status: "invalid",
      failureClass: "invalid-input",
      errors: invalidErrors,
      residentMessage:
        "Check the highlighted fields and correct them before continuing.",
    },
    applicationValues: emptyPermitAppointmentValues,
    validationErrors: invalidErrors,
    availableWindows: noAvailableWindows,
  },
  loading: {
    state: {
      status: "submitting",
      ...permitRequestIdentity,
      attempt: 1,
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    residentContent: {
      loading: "Submitting synthetic appointment request...",
    },
  },
  success: {
    state: {
      status: "success",
      ...permitRequestIdentity,
      confirmationReference: permitConfirmationReference,
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    confirmationReference: permitConfirmationReference,
  },
  failure: {
    state: {
      status: "failure",
      ...permitRequestIdentity,
      attempt: 1,
      failureClass: "service-unavailable",
      recoveryAction: "retry-same-action",
      residentMessage:
        "The appointment example is temporarily unavailable. You may retry this same example once.",
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
  },
  uncertain: {
    state: {
      status: "failure",
      ...permitRequestIdentity,
      attempt: 1,
      failureClass: "outcome-uncertain",
      recoveryAction: "contact-service",
      residentMessage:
        "We could not confirm whether the appointment example completed. Do not submit it again until its status is checked.",
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
  },
  recovered: {
    state: {
      status: "recovered",
      ...permitRequestIdentity,
      recoveryMethod: "retry",
      confirmationReference: permitConfirmationReference,
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    confirmationReference: permitConfirmationReference,
  },
} as const satisfies Record<PermitRequestFixtureName, PermitRequestFixture>;
