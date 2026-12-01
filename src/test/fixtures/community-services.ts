import type { CommunityServiceSummary } from "../../features/services/ServiceCard";

export interface SyntheticServiceRequest {
  readonly id: string;
  readonly query: string;
}

export type ServiceRequestStatus =
  "loading" | "empty" | "success" | "invalid-input" | "request-failure";

export type ServiceRequestOutcome =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "success"; services: readonly CommunityServiceSummary[] }
  | { status: "invalid-input"; message: string }
  | { status: "request-failure"; message: string };

export type CommunityServiceRequestFixtures = {
  [Status in ServiceRequestStatus]: {
    request: SyntheticServiceRequest;
    outcome: Extract<ServiceRequestOutcome, { status: Status }>;
  };
};

const publicLibraryRequest = {
  id: "SYNTHETIC-DEMO-REQUEST-0001",
  query: "help finding public library borrowing support",
} as const satisfies SyntheticServiceRequest;

const successfulServices = [
  {
    id: "SYNTHETIC-DEMO-SERVICE-0001",
    category: "Public library",
    serviceArea: "Central service zone",
  },
  {
    id: "SYNTHETIC-DEMO-SERVICE-0002",
    category: "Resident support",
    serviceArea: "North service zone",
  },
] as const satisfies readonly CommunityServiceSummary[];

export const communityServiceRequestFixtures = {
  loading: {
    request: publicLibraryRequest,
    outcome: { status: "loading" },
  },
  empty: {
    request: publicLibraryRequest,
    outcome: { status: "empty" },
  },
  success: {
    request: publicLibraryRequest,
    outcome: { status: "success", services: successfulServices },
  },
  "invalid-input": {
    request: {
      id: "SYNTHETIC-DEMO-INVALID-REQUEST-0001",
      query: "",
    },
    outcome: {
      status: "invalid-input",
      message: "Enter a service or topic to search.",
    },
  },
  "request-failure": {
    request: publicLibraryRequest,
    outcome: {
      status: "request-failure",
      message: "Sample service search is unavailable. Try again.",
    },
  },
} as const satisfies CommunityServiceRequestFixtures;

export const communityServiceFixtures = successfulServices;
