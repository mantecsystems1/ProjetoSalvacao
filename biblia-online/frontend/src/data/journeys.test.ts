import { describe, expect, it } from "vitest";
import { ERAS, JOURNEYS, PLACES, PLACES_BY_ID } from "@/data/journeys";

describe("places", () => {
  it("have unique ids and coordinates inside the Bible lands / Mediterranean", () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    for (const p of PLACES) {
      expect(p.lat, p.id).toBeGreaterThan(25);
      expect(p.lat, p.id).toBeLessThan(45);
      expect(p.lon, p.id).toBeGreaterThan(10);
      expect(p.lon, p.id).toBeLessThan(50);
      expect(p.sourceUrl).toMatch(/^https:\/\/www\.openbible\.info\/geo\/ancient\//);
    }
  });
});

describe("journeys and eras", () => {
  it("only reference known places, with a verse for every stop", () => {
    for (const journey of JOURNEYS) {
      expect(journey.stops.length, journey.id).toBeGreaterThan(3);
      expect(ERAS.some((e) => e.id === journey.era), journey.id).toBe(true);
      for (const stop of journey.stops) {
        expect(PLACES_BY_ID.has(stop.place), `${journey.id}: ${stop.place}`).toBe(true);
        expect(stop.chapter).toBeGreaterThan(0);
        expect(stop.verse).toBeGreaterThan(0);
      }
    }
    for (const era of ERAS) {
      for (const id of era.places) expect(PLACES_BY_ID.has(id), `${era.id}: ${id}`).toBe(true);
    }
  });

  it("covers Paul's three journeys, the trip to Rome, the exodus, Abraham and Jesus", () => {
    expect(JOURNEYS.map((j) => j.id)).toEqual(["abraao", "exodo", "jesus", "paulo-1", "paulo-2", "paulo-3", "paulo-roma"]);
  });
});
