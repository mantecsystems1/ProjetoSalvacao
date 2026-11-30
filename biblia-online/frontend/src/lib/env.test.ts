import { afterEach, describe, expect, it, vi } from "vitest";
import { getServerApiUrl } from "@/lib/env";

describe("getServerApiUrl", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("prefers the internal Docker URL when it is set", () => {
    vi.stubEnv("API_INTERNAL_URL", "http://api:8080");
    expect(getServerApiUrl()).toBe("http://api:8080");
  });

  it("falls back to the public URL", () => {
    vi.stubEnv("API_INTERNAL_URL", "");
    expect(getServerApiUrl()).toBe("https://api.example.com");
  });
});
