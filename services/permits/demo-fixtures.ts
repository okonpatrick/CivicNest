import type { RequestState } from "@civicnest/utils";

export type SyntheticRequestOutcome =
  "success" | "service-unavailable" | "outcome-uncertain";

export interface PermitAvailabilityOption {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
}

export type PermitAvailabilityFixture =
  | { readonly status: "idle"; readonly message: string }
  | { readonly status: "loading"; readonly message: string }
  | { readonly status: "empty"; readonly message: string }
  | { readonly status: "error"; readonly message: string }
  | {
      readonly status: "success";
      readonly message: string;
      readonly options: readonly PermitAvailabilityOption[];
    };

export interface PermitAppointmentValues {
  readonly permitCategory: string;
  readonly preferredDate: string;
  readonly optionalNote: string;
}

export interface PermitRequestFixture {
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

export const permitsLoadingDemoFixture: PermitAvailabilityFixture = {
  status: "loading",
  message: "Searching fictional appointment availability...",
};

export const permitsEmptyAvailabilityFixture: PermitAvailabilityFixture = {
  status: "empty",
  message:
    "No fictional appointment windows are available in this sample. No real appointment system was checked.",
};

export const permitsAvailabilityErrorFixture: PermitAvailabilityFixture = {
  status: "error",
  message:
    "Sample availability could not be displayed. Try searching the fictional examples again.",
};

export const permitsSuccessDemoFixture: PermitAvailabilityFixture = {
  status: "success",
  message: "Fictional appointment windows are ready to review.",
  options: [
    {
      id: "synthetic-weekday-morning",
      label: "Example option A: a fictional weekday morning window",
      detail:
        "A synthetic example only. Choosing it does not reserve an appointment or send a request.",
    },
    {
      id: "synthetic-weekday-afternoon",
      label: "Example option B: a fictional weekday afternoon window",
      detail:
        "A synthetic example with longer explanatory text that wraps on narrow screens.",
    },
  ],
};

export const emptyPermitAppointmentValues: PermitAppointmentValues = {
  permitCategory: "",
  preferredDate: "",
  optionalNote: "",
};

export const permitAppointmentCategories = [
  {
    value: "fictional-community-event",
    label: "Community event",
  },
  {
    value: "fictional-temporary-street-use",
    label: "Temporary street use",
  },
] as const;

const draftApplication: PermitAppointmentValues = {
  permitCategory: "fictional-community-event",
  preferredDate: "2026-04-15",
  optionalNote: "Fictional appointment details for demonstration only.",
};

const noAvailableWindows: readonly PermitAvailabilityOption[] = [];
export const permitRequestIdentity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-PERMIT-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-PERMIT-0001",
} as const;

export const permitConfirmationReference =
  "DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001" as const;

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
