import { expect, test } from "@playwright/test";
import { categories, filterIcons, type CatalogFilterEntry } from "../src/lib/icon-catalog-filter";

const data = [
  { key: "RadarIcon", label: "Radar", category: "sensor", kind: "motion" },
  { key: "sensor.thermal", label: "Thermal", category: "sensor", kind: "symbol" },
  { key: "AntennaIcon", label: "Antenna", category: "rf", kind: "motion" },
  { key: "state.nominal", label: "Nominal", category: "state", kind: "symbol" },
] as const satisfies readonly CatalogFilterEntry[];

test("catalog filters combine category, collection and bilingual search", () => {
  expect(Object.keys(categories)).toHaveLength(16);
  expect(filterIcons(data, "  ", "all")).toHaveLength(4);
  expect(filterIcons(data, "sensorler", "all", "sensor")).toHaveLength(2);
  expect(filterIcons(data, "SENSÖRLER RADAR", "motion", "sensor").map(x => x.key)).toEqual(["RadarIcon"]);
  expect(filterIcons(data, "durumu", "symbol", "state").map(x => x.key)).toEqual(["state.nominal"]);
  expect(filterIcons(data, "radar", "symbol", "sensor")).toEqual([]);
  expect(filterIcons(data, "", "motion", "rf").map(x => x.key)).toEqual(["AntennaIcon"]);
  expect(filterIcons(data, "unknown", "all")).toEqual([]);
});
