import { describe, it, expect } from "vitest";
import {
  type Conversion,
  categories,
  convert,
  formatAmount,
  formatFactor,
  formatNumber,
  getReference,
  inputUnitOf,
  outputUnitOf,
  toInputString,
} from "./conversions";

/** Every conversion across every category, flattened. */
const allConversions: Conversion[] = categories.flatMap((c) => c.conversions);

/** Look up a conversion by id, failing loudly if it was renamed/removed. */
function byId(id: string): Conversion {
  const found = allConversions.find((c) => c.id === id);
  if (!found) throw new Error(`no conversion with id "${id}"`);
  return found;
}

describe("convert — known values", () => {
  it("temperature °F → °C", () => {
    const t = byId("temperature");
    expect(convert(t, 32, "us-to-tw")).toBeCloseTo(0, 10);
    expect(convert(t, 212, "us-to-tw")).toBeCloseTo(100, 10);
    expect(convert(t, 98.6, "us-to-tw")).toBeCloseTo(37, 10);
    expect(convert(t, -40, "us-to-tw")).toBeCloseTo(-40, 10);
  });

  it("temperature °C → °F", () => {
    const t = byId("temperature");
    expect(convert(t, 0, "tw-to-us")).toBeCloseTo(32, 10);
    expect(convert(t, 100, "tw-to-us")).toBeCloseTo(212, 10);
    expect(convert(t, 37, "tw-to-us")).toBeCloseTo(98.6, 10);
  });

  it("currency USD ↔ TWD at the pinned rate", () => {
    const c = byId("usd-twd");
    expect(convert(c, 1, "us-to-tw")).toBeCloseTo(32.5, 10);
    expect(convert(c, 100, "us-to-tw")).toBeCloseTo(3250, 10);
    expect(convert(c, 32.5, "tw-to-us")).toBeCloseTo(1, 10);
  });

  it("length conversions", () => {
    expect(convert(byId("inch-cm"), 1, "us-to-tw")).toBeCloseTo(2.54, 10);
    expect(convert(byId("foot-m"), 1, "us-to-tw")).toBeCloseTo(0.3048, 10);
    expect(convert(byId("mile-km"), 1, "us-to-tw")).toBeCloseTo(1.609344, 10);
    expect(convert(byId("mile-km"), 26.2, "us-to-tw")).toBeCloseTo(42.1648128, 6);
  });

  it("weight conversions", () => {
    expect(convert(byId("pound-kg"), 1, "us-to-tw")).toBeCloseTo(0.45359237, 10);
    expect(convert(byId("ounce-g"), 16, "us-to-tw")).toBeCloseTo(453.59237, 6);
    // 1 台斤 is fixed at 600 g, so 1 lb = 0.45359237 / 0.6 台斤.
    expect(convert(byId("pound-jin"), 1, "us-to-tw")).toBeCloseTo(0.75598728, 6);
  });

  it("volume conversion", () => {
    expect(convert(byId("gallon-l"), 1, "us-to-tw")).toBeCloseTo(3.785411784, 9);
  });

  it("area conversions match their human-readable notes", () => {
    // README/note: 800 sq ft ≈ 22.5 坪, 1 acre ≈ 1224 坪.
    expect(convert(byId("sqft-ping"), 800, "us-to-tw")).toBeCloseTo(22.48, 1);
    expect(convert(byId("acre-ping"), 1, "us-to-tw")).toBeCloseTo(1224.17, 1);
  });

  it("fuel economy conversion", () => {
    // 30 mpg ≈ 12.75 km/L.
    expect(convert(byId("mpg-kmpl"), 30, "us-to-tw")).toBeCloseTo(12.75, 1);
  });
});

describe("convert — round trip", () => {
  const samples = [0.5, 1, 7, 42, 100, 1234.5];

  for (const c of allConversions) {
    it(`${c.id} survives a there-and-back conversion`, () => {
      for (const v of samples) {
        const toTw = convert(c, convert(c, v, "us-to-tw"), "tw-to-us");
        expect(toTw, `${c.id} us→tw→us @ ${v}`).toBeCloseTo(v, 9);

        const toUs = convert(c, convert(c, v, "tw-to-us"), "us-to-tw");
        expect(toUs, `${c.id} tw→us→tw @ ${v}`).toBeCloseTo(v, 9);
      }
    });
  }
});

describe("getReference", () => {
  it("uses the explicit formula when one is defined", () => {
    const t = byId("temperature");
    expect(getReference(t, "us-to-tw")).toBe(t.formula?.usToTw);
    expect(getReference(t, "tw-to-us")).toBe(t.formula?.twToUs);
  });

  it("derives a '1 unit = factor' reference for proportional conversions", () => {
    expect(getReference(byId("inch-cm"), "us-to-tw")).toBe("1 inch = 2.54 cm");
    expect(getReference(byId("mile-km"), "us-to-tw")).toBe("1 mile = 1.609 km");
    expect(getReference(byId("inch-cm"), "tw-to-us")).toBe("1 cm = 0.3937 inch");
  });
});

describe("formatNumber", () => {
  it("returns a dash for non-finite values", () => {
    expect(formatNumber(NaN)).toBe("—");
    expect(formatNumber(Infinity)).toBe("—");
  });

  it("returns '0' for zero", () => {
    expect(formatNumber(0)).toBe("0");
  });

  it("uses fewer decimal places as magnitude grows", () => {
    expect(formatNumber(3250)).toBe("3,250");
    expect(formatNumber(92.3077)).toBe("92.31");
    expect(formatNumber(2.54)).toBe("2.54");
    expect(formatNumber(0.39370078)).toBe("0.3937");
  });

  it("trims trailing zeros", () => {
    expect(formatNumber(25)).toBe("25");
    expect(formatNumber(100)).toBe("100");
  });
});

describe("formatFactor", () => {
  it("rounds to four significant figures", () => {
    expect(formatFactor(2.54)).toBe("2.54");
    expect(formatFactor(1.609344)).toBe("1.609");
    expect(formatFactor(0.45359237)).toBe("0.4536");
  });

  it("returns a dash for non-finite values", () => {
    expect(formatFactor(Infinity)).toBe("—");
  });
});

describe("toInputString", () => {
  it("produces a clean, separator-free string", () => {
    expect(toInputString(100)).toBe("100");
    expect(toInputString(0.3048)).toBe("0.3048");
    expect(toInputString(-40)).toBe("-40");
  });

  it("returns an empty string for non-finite values", () => {
    expect(toInputString(NaN)).toBe("");
  });
});

describe("formatAmount", () => {
  it("prepends a currency prefix when the unit has one", () => {
    const usd = inputUnitOf(byId("usd-twd"), "us-to-tw");
    expect(formatAmount(usd, 100)).toBe("$100");
  });

  it("omits the prefix for plain units", () => {
    const cm = outputUnitOf(byId("inch-cm"), "us-to-tw");
    expect(formatAmount(cm, 2.54)).toBe("2.54");
  });
});

describe("categories — data integrity", () => {
  it("every conversion id is unique", () => {
    const ids = allConversions.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every category id is unique", () => {
    const ids = categories.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every category has at least one conversion", () => {
    for (const c of categories) {
      expect(c.conversions.length, c.id).toBeGreaterThan(0);
    }
  });

  it("no conversion has a zero scale factor (would break the reverse direction)", () => {
    for (const c of allConversions) {
      expect(c.a, c.id).not.toBe(0);
    }
  });

  it("non-proportional conversions (b ≠ 0) ship an explicit formula", () => {
    for (const c of allConversions) {
      if (c.b !== 0) expect(c.formula, c.id).toBeDefined();
    }
  });

  it("every conversion provides tap-to-fill examples for both sides", () => {
    for (const c of allConversions) {
      expect(c.examples.us.length, c.id).toBeGreaterThan(0);
      expect(c.examples.tw.length, c.id).toBeGreaterThan(0);
    }
  });
});

describe("temperature note", () => {
  const note = byId("temperature").note;

  it("describes the cold and hot ends differently", () => {
    expect(note(0, -5)).not.toBe(note(0, 35));
  });

  it("keys the description off the Celsius value", () => {
    // 18–26 °C falls in the "comfortable" band.
    expect(note(0, 22)).toContain("舒適");
  });
});
