import type { RequestState } from "@civicnest/utils";

export interface ResidentSupportDemoFixture {
  category: string;
  summary: string;
  topics: readonly string[];
}

// Synthetic-only examples; never populate this fixture from resident records.
export const residentSupportDemoFixture: ResidentSupportDemoFixture = {
  category: "General guidance",
  summary:
    "Example guidance is ready to explore. This synthetic message demonstrates wrapping for longer service instructions without hiding nearby controls.",
  topics: [
    "Getting started",
    "Community resources",
    "Preparing a fictional service request using general example information",
  ],
};

export interface MissedBinFormValues {
  readonly location: string;
  readonly collectionDate: string;
  readonly reportCategory: string;
  readonly collectionContext: string;
  readonly optionalDetails?: string;
}

export interface MissedBinConfirmationDetails {
  readonly reference: `DEMO-ONLY-NOT-A-BOOKING-${string}`;
  readonly message: string;
}

export interface MissedBinRequestFixture {
  readonly state: RequestState;
  readonly formValues: MissedBinFormValues;
  readonly validationErrors: readonly string[];
  readonly requestHistory: readonly never[];
  readonly confirmationDetails?: MissedBinConfirmationDetails;
  readonly residentContent?: {
    readonly empty?: { readonly title: string; readonly description: string };
    readonly loading?: string;
  };
}

export type MissedBinFixtureName =
  | "empty"
  | "draft"
  | "invalid"
  | "loading"
  | "success"
  | "failure"
  | "recovered";

const emptyValues: MissedBinFormValues = {
  location: "",
  collectionDate: "",
  reportCategory: "",
  collectionContext: "",
};

const draftValues: MissedBinFormValues = {
  location: "UNIT 0 / IMAGINARY BLOCK",
  collectionDate: "2026-04-15",
  reportCategory: "fictional-household-collection",
  collectionContext: "collection-day-passed",
};

export const missedBinRequestIdentity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-RESIDENT-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-RESIDENT-0001",
} as const;

export const missedBinConfirmationReference =
  "DEMO-ONLY-NOT-A-BOOKING-RESIDENT-0001" as const;

const invalidValues = [
  "Enter a fictional, non-deliverable location.",
  "Choose a missed collection date in YYYY-MM-DD format.",
] as const;

const confirmationDetails: MissedBinConfirmationDetails = {
  reference: missedBinConfirmationReference,
  message:
    "Synthetic report received for this demonstration; no municipal service was contacted.",
};

export const missedBinRequestFixtures = {
  empty: {
    state: { status: "initial" },
    formValues: emptyValues,
    validationErrors: [],
    requestHistory: [],
    residentContent: {
      empty: {
        title: "No example reports",
        description: "There is no synthetic report history yet.",
      },
    },
  },
  draft: {
    state: { status: "draft" },
    formValues: draftValues,
    validationErrors: [],
    requestHistory: [],
  },
  invalid: {
    state: {
      status: "invalid",
      failureClass: "invalid-input",
      errors: invalidValues,
      residentMessage:
        "Check the highlighted fields and correct them before continuing.",
    },
    formValues: emptyValues,
    validationErrors: invalidValues,
    requestHistory: [],
  },
  loading: {
    state: {
      status: "submitting",
      ...missedBinRequestIdentity,
      attempt: 1,
    },
    formValues: draftValues,
    validationErrors: [],
    requestHistory: [],
    residentContent: {
      loading: "Submitting synthetic missed-bin report...",
    },
  },
  success: {
    state: {
      status: "success",
      ...missedBinRequestIdentity,
      confirmationReference: confirmationDetails.reference,
    },
    formValues: draftValues,
    validationErrors: [],
    requestHistory: [],
    confirmationDetails,
  },
  failure: {
    state: {
      status: "failure",
      ...missedBinRequestIdentity,
      attempt: 1,
      failureClass: "service-unavailable",
      recoveryAction: "retry-same-action",
      residentMessage:
        "The service is temporarily unavailable. You can try this example once more.",
    },
    formValues: draftValues,
    validationErrors: [],
    requestHistory: [],
  },
  recovered: {
    state: {
      status: "recovered",
      ...missedBinRequestIdentity,
      recoveryMethod: "retry",
      confirmationReference: confirmationDetails.reference,
    },
    formValues: draftValues,
    validationErrors: [],
    requestHistory: [],
    confirmationDetails: {
      ...confirmationDetails,
      message:
        "The synthetic report example recovered after one retry; no municipal service was contacted.",
    },
  },
} as const satisfies Record<MissedBinFixtureName, MissedBinRequestFixture>;

export const missedBinReportCategories = [
  {
    value: "fictional-household-collection",
    label: "Household collection missed on the fictional scheduled day",
  },
  {
    value: "fictional-recycling-collection",
    label:
      "Recycling collection example with a longer explanation that remains readable on narrow screens",
  },
] as const;

export const missedBinCollectionContexts = [
  {
    value: "collection-day-passed",
    label: "The fictional collection day passed",
  },
  {
    value: "container-not-visited",
    label: "A sample container was not visited during the example collection",
  },
] as const;
