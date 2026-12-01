import { describe, expect, it } from "vitest";
import { communityServiceRequestFixtures } from "./community-services";

describe("community service request fixtures", () => {
  it("provides each interface state for the fictional library request", () => {
    expect(communityServiceRequestFixtures.loading.request).toEqual({
      id: "SYNTHETIC-DEMO-REQUEST-0001",
      query: "help finding public library borrowing support",
    });
    expect(Object.keys(communityServiceRequestFixtures).sort()).toEqual([
      "empty",
      "invalid-input",
      "loading",
      "request-failure",
      "success",
    ]);

    expect(communityServiceRequestFixtures.loading.outcome).toEqual({
      status: "loading",
    });
    expect(communityServiceRequestFixtures.empty.outcome).toEqual({
      status: "empty",
    });
    expect(communityServiceRequestFixtures.success.outcome).toEqual({
      status: "success",
      services: [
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
      ],
    });
    expect(communityServiceRequestFixtures["invalid-input"].outcome).toEqual({
      status: "invalid-input",
      message: "Enter a service or topic to search.",
    });
    expect(communityServiceRequestFixtures["request-failure"].outcome).toEqual({
      status: "request-failure",
      message: "Sample service search is unavailable. Try again.",
    });
    expect(communityServiceRequestFixtures.success.request).toEqual(
      communityServiceRequestFixtures.loading.request,
    );
    expect(JSON.stringify(communityServiceRequestFixtures)).not.toMatch(
      /https?:\/\/|@|password|credential|token/i,
    );
    const identifiers = [
      communityServiceRequestFixtures.loading.request.id,
      communityServiceRequestFixtures["invalid-input"].request.id,
      ...communityServiceRequestFixtures.success.outcome.services.map(
        (service) => service.id,
      ),
    ];
    expect(identifiers.every((id) => /^(SYNTHETIC|DEMO-ONLY)-/.test(id))).toBe(
      true,
    );
  });
});
