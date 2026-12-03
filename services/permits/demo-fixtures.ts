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

export const permitRequestIdentity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-PERMIT-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-PERMIT-0001",
} as const;

export const permitConfirmationReference =
  "DEMO-ONLY-NOT-A-BOOKING-PERMIT-0001" as const;
