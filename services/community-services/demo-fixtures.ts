import type { RequestState } from "@civicnest/utils";

export interface CommunityServiceDemoFixture {
  name: string;
  summary: string;
}

export type CommunityServicesDemoFixture =
  | { status: "error"; message: string }
  | { status: "empty"; message: string }
  | { status: "success"; services: readonly CommunityServiceDemoFixture[] };

// Synthetic-only examples; never populate this fixture from service records.
export const communityServicesErrorDemoFixture: CommunityServicesDemoFixture = {
  status: "error",
  message:
    "The synthetic sample request failed. Example services could not be loaded.",
};

export const communityServicesEmptyDemoFixture: CommunityServicesDemoFixture = {
  status: "empty",
  message: "No sample services match this fictional example.",
};

export const communityServicesSuccessDemoFixture: CommunityServicesDemoFixture =
  {
    status: "success",
    services: [
      {
        name: "Community learning and shared skills example",
        summary:
          "A synthetic example of a neighborhood learning resource with a longer description that wraps without pushing actions outside the card.",
      },
      {
        name: "Shared spaces",
        summary:
          "A fictional shared-space example with general information only; no real service listing or resident details are represented.",
      },
    ],
  };

export interface FacilityAccessValues {
  readonly facilityChoice: FacilityChoice;
  readonly requestedDate: string;
  readonly visitPurpose: string;
  readonly optionalAccessNote?: string;
}

export type FacilityChoice =
  "" | "learning-hall" | "garden-room" | "accessible-meeting-room";

export type FacilityAccessSyntheticOutcome =
  "success" | "service-unavailable" | "outcome-uncertain";

export interface FacilityAvailabilityFixture {
  readonly outcome: "available" | "unavailable";
  readonly facilityChoice: Exclude<FacilityChoice, "">;
  readonly requestedDate: string;
  readonly residentMessage: string;
}

export type FacilityAvailabilityFixtureName = "available" | "unavailable";

export const facilityAccessAvailabilityFixtures = {
  available: {
    outcome: "available",
    facilityChoice: "learning-hall",
    requestedDate: "2026-04-15",
    residentMessage:
      "This fictional facility has a sample access option for this date. This is not a reservation.",
  },
  unavailable: {
    outcome: "unavailable",
    facilityChoice: "garden-room",
    requestedDate: "2026-04-15",
    residentMessage:
      "This facility is not available for your selected date. Choose another date or facility.",
  },
} as const satisfies Record<
  FacilityAvailabilityFixtureName,
  FacilityAvailabilityFixture
>;

export interface FacilityAccessRequestFixture {
  readonly state: RequestState;
  readonly requestValues: FacilityAccessValues;
  readonly validationErrors: readonly string[];
  readonly facilityHistory: readonly never[];
  readonly confirmationReference?: `DEMO-ONLY-NOT-A-BOOKING-${string}`;
  readonly residentContent?: {
    readonly empty?: { readonly title: string; readonly description: string };
    readonly loading?: string;
  };
}

export type FacilityAccessFixtureName =
  | "empty"
  | "draft"
  | "invalid"
  | "loading"
  | "success"
  | "failure"
  | "recovered";

const emptyRequest: FacilityAccessValues = {
  facilityChoice: "",
  requestedDate: "",
  visitPurpose: "",
};

const draftRequest: FacilityAccessValues = {
  facilityChoice: "learning-hall",
  requestedDate: "2026-04-15",
  visitPurpose:
    "Fictional group meeting to review community learning materials",
};

export const facilityAccessRequestIdentity = {
  correlationId: "SYNTHETIC-DEMO-CORRELATION-FACILITY-0001",
  idempotencyKey: "SYNTHETIC-DEMO-IDEMPOTENCY-FACILITY-0001",
} as const;
const confirmationReference = "DEMO-ONLY-NOT-A-BOOKING-FACILITY-0001" as const;
const invalidErrors = [
  "Choose a fictional facility.",
  "Enter a requested date in YYYY-MM-DD format.",
  "Describe the fictional visit in at least 10 characters.",
] as const;

export const facilityAccessRequestFixtures = {
  empty: {
    state: { status: "initial" },
    requestValues: emptyRequest,
    validationErrors: [],
    facilityHistory: [],
    residentContent: {
      empty: {
        title: "No sample facility history",
        description: "There are no fictional access requests in this example.",
      },
    },
  },
  draft: {
    state: { status: "draft" },
    requestValues: draftRequest,
    validationErrors: [],
    facilityHistory: [],
  },
  invalid: {
    state: {
      status: "invalid",
      failureClass: "invalid-input",
      errors: invalidErrors,
      residentMessage:
        "Check the highlighted fields and correct them before continuing.",
    },
    requestValues: emptyRequest,
    validationErrors: invalidErrors,
    facilityHistory: [],
  },
  loading: {
    state: {
      status: "submitting",
      ...facilityAccessRequestIdentity,
      attempt: 1,
    },
    requestValues: draftRequest,
    validationErrors: [],
    facilityHistory: [],
    residentContent: {
      loading: "Submitting synthetic facility-access request...",
    },
  },
  success: {
    state: {
      status: "success",
      ...facilityAccessRequestIdentity,
      confirmationReference,
    },
    requestValues: draftRequest,
    validationErrors: [],
    facilityHistory: [],
    confirmationReference,
  },
  failure: {
    state: {
      status: "failure",
      ...facilityAccessRequestIdentity,
      attempt: 1,
      failureClass: "service-unavailable",
      recoveryAction: "retry-same-action",
      residentMessage:
        "The service is temporarily unavailable. You can try this example once more.",
    },
    requestValues: draftRequest,
    validationErrors: [],
    facilityHistory: [],
  },
  recovered: {
    state: {
      status: "recovered",
      ...facilityAccessRequestIdentity,
      recoveryMethod: "retry",
      confirmationReference,
    },
    requestValues: draftRequest,
    validationErrors: [],
    facilityHistory: [],
    confirmationReference,
  },
} as const satisfies Record<
  FacilityAccessFixtureName,
  FacilityAccessRequestFixture
>;
