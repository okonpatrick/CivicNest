import type { RequestState } from "@civicnest/utils";

export interface PermitOptionDemoFixture {
  label: string;
  detail: string;
}

export type PermitsDemoFixture =
  | { status: "loading"; message: string }
  | { status: "success"; options: readonly PermitOptionDemoFixture[] };

// Synthetic-only examples; never populate this fixture from permit requests.
export const permitsLoadingDemoFixture: PermitsDemoFixture = {
  status: "loading",
  message: "Loading sample appointment options.",
};

export const permitsSuccessDemoFixture: Extract<
  PermitsDemoFixture,
  { status: "success" }
> = {
  status: "success",
  options: [
    {
      label: "Example option A: a fictional weekday morning appointment window",
      detail:
        "A synthetic example of available times; choosing this option does not reserve an appointment or send a request.",
    },
    {
      label:
        "Example option B: a fictional weekday afternoon appointment window",
      detail:
        "Another synthetic example with longer explanatory text that should wrap within a narrow card.",
    },
  ],
};

export interface PermitAppointmentValues {
  readonly permitCategory: string;
  readonly preferredDate: string;
  readonly optionalNote?: string;
}

export interface PermitRequestFixture {
  readonly state: RequestState;
  readonly applicationValues: PermitAppointmentValues;
  readonly validationErrors: readonly string[];
  readonly availableWindows: readonly PermitOptionDemoFixture[];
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
  | "recovered";

const emptyApplication: PermitAppointmentValues = {
  permitCategory: "",
  preferredDate: "",
};

const draftApplication: PermitAppointmentValues = {
  permitCategory: "fictional-community-event",
  preferredDate: "2026-04-15",
};

const noAvailableWindows: readonly PermitOptionDemoFixture[] = [];
const requestIdentity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-PERMIT-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-PERMIT-0001",
} as const;
const confirmationReference = "DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001" as const;
const invalidErrors = [
  "Choose a fictional permit category.",
  "Enter a preferred date in YYYY-MM-DD format.",
] as const;

export const permitAppointmentRequestFixtures = {
  empty: {
    state: { status: "initial" },
    applicationValues: emptyApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    residentContent: {
      empty: {
        title: "No sample appointment windows",
        description: "No fictional appointment options are available.",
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
    applicationValues: emptyApplication,
    validationErrors: invalidErrors,
    availableWindows: noAvailableWindows,
  },
  loading: {
    state: {
      status: "submitting",
      ...requestIdentity,
      attempt: 1,
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    residentContent: {
      loading: "Loading synthetic permit appointment options...",
    },
  },
  success: {
    state: {
      status: "success",
      ...requestIdentity,
      confirmationReference,
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    confirmationReference,
  },
  failure: {
    state: {
      status: "failure",
      ...requestIdentity,
      attempt: 1,
      failureClass: "service-unavailable",
      recoveryAction: "retry-same-action",
      residentMessage:
        "The service is temporarily unavailable. You can try this example once more.",
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
  },
  recovered: {
    state: {
      status: "recovered",
      ...requestIdentity,
      recoveryMethod: "retry",
      confirmationReference,
    },
    applicationValues: draftApplication,
    validationErrors: [],
    availableWindows: noAvailableWindows,
    confirmationReference,
  },
} as const satisfies Record<PermitRequestFixtureName, PermitRequestFixture>;
