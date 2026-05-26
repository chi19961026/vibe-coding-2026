// All conversion data and logic for the converter app.
//
// Each conversion is stored ONCE as an affine relation between a US unit and a
// Taiwan unit:
//
//     twValue = a * usValue + b
//
// Both directions are derived from this single definition — there is no
// duplicated reverse-conversion logic. `convert()` runs it forwards or
// backwards depending on the chosen direction. Everything runs on-device.

export type Direction = "us-to-tw" | "tw-to-us";

export type Unit = {
  /** Chinese name, e.g. "英里". */
  label: string;
  /** Short symbol, e.g. "mile". */
  symbol: string;
  /** Currency prefix shown before the amount, e.g. "$" or "NT$". */
  prefix?: string;
};

export type Conversion = {
  id: string;
  /** US-side unit. */
  us: Unit;
  /** Taiwan-side unit. */
  tw: Unit;
  /** Affine relation: twValue = a * usValue + b. */
  a: number;
  b: number;
  /** Explicit formula text; required when b !== 0 (non-proportional). */
  formula?: { usToTw: string; twToUs: string };
  /** Tap-to-fill sample values, one list per input side. */
  examples: { us: number[]; tw: number[] };
  /** Allow negative input (e.g. sub-zero temperature). */
  allowNegative?: boolean;
  /** Taiwanese-friendly context note (receives both side values). */
  note: (usValue: number, twValue: number) => string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  description: string;
  conversions: Conversion[];
};

// --- Exact conversion constants -------------------------------------------
const M2_PER_SQFT = 0.09290304;
const M2_PER_PING = 3.305785124; // 1 坪 = (6 台尺)²
const M2_PER_ACRE = 4046.8564224;
const KM_PER_MILE = 1.609344;
const L_PER_GALLON = 3.785411784; // US liquid gallon

// Static reference exchange rate. Update this single constant to refresh it.
const USD_TWD_RATE = 32.5; // 1 USD = 32.5 TWD

// --- Core conversion + formatting -----------------------------------------

/** Convert a value in the chosen direction. */
export function convert(
  conversion: Conversion,
  value: number,
  direction: Direction
): number {
  const { a, b } = conversion;
  return direction === "us-to-tw" ? a * value + b : (value - b) / a;
}

/** Input unit for the current direction. */
export function inputUnitOf(c: Conversion, d: Direction): Unit {
  return d === "us-to-tw" ? c.us : c.tw;
}

/** Output unit for the current direction. */
export function outputUnitOf(c: Conversion, d: Direction): Unit {
  return d === "us-to-tw" ? c.tw : c.us;
}

/**
 * Reference value / formula for the active direction — e.g.
 * "1 mile = 1.609 km" or "°C = (°F − 32) × 5/9".
 */
export function getReference(c: Conversion, d: Direction): string {
  if (c.formula) {
    return d === "us-to-tw" ? c.formula.usToTw : c.formula.twToUs;
  }
  return d === "us-to-tw"
    ? `1 ${c.us.symbol} = ${formatFactor(c.a)} ${c.tw.symbol}`
    : `1 ${c.tw.symbol} = ${formatFactor(1 / c.a)} ${c.us.symbol}`;
}

/**
 * Format a result value: ~4 significant digits, trailing zeros trimmed,
 * with locale thousands separators.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";

  const abs = Math.abs(value);
  let decimals: number;
  if (abs >= 1000) decimals = 0;
  else if (abs >= 100) decimals = 1;
  else if (abs >= 10) decimals = 2;
  else if (abs >= 1) decimals = 3;
  else decimals = 4;

  return value.toLocaleString("zh-TW", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  });
}

/** Format a conversion factor to 4 significant figures. */
export function formatFactor(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const rounded = Number(value.toPrecision(4));
  return rounded.toLocaleString("zh-TW", { maximumFractionDigits: 20 });
}

/** Turn a number into a clean, separator-free string for an input box. */
export function toInputString(value: number): string {
  if (!Number.isFinite(value)) return "";
  return String(Number(value.toPrecision(6)));
}

/** Format a value with its unit's currency prefix (if any) prepended. */
export function formatAmount(unit: Unit, value: number): string {
  return `${unit.prefix ?? ""}${formatNumber(value)}`;
}

// --- Temperature feel helper ----------------------------------------------
function temperatureNote(_us: number, celsius: number): string {
  let feel: string;
  if (celsius < 0) feel = "❄️ 結冰級的酷寒，務必保暖並留意路面結冰。";
  else if (celsius < 10) feel = "🧥 很冷，需要一件厚外套。";
  else if (celsius < 18) feel = "🍂 微涼，薄外套或長袖剛剛好。";
  else if (celsius < 26) feel = "😊 舒適宜人，像台灣怡人的秋天。";
  else if (celsius < 32) feel = "👕 溫暖偏熱，穿短袖最舒服。";
  else feel = "🥵 相當炎熱，記得防曬、多補充水分。";
  return `${feel} 人體體溫 98.6°F 等於 37°C；美國冷氣常設在 68–72°F（約 20–22°C）。`;
}

// --- Conversion definitions ------------------------------------------------
const currency: Conversion = {
  id: "usd-twd",
  us: { label: "美元", symbol: "USD", prefix: "$" },
  tw: { label: "新台幣", symbol: "TWD", prefix: "NT$" },
  a: USD_TWD_RATE,
  b: 0,
  // The exchange rate is one fact, so it is pinned for both directions.
  formula: {
    usToTw: `1 USD = ${USD_TWD_RATE} TWD`,
    twToUs: `1 USD = ${USD_TWD_RATE} TWD`,
  },
  examples: { us: [1, 10, 100], tw: [100, 1000, 3000] },
  note: () =>
    "這是固定參考匯率；實際匯率每天浮動，請以銀行或刷卡當下為準。提醒：美國標價未含稅，結帳會再加約 8–10% 銷售稅，餐廳另給 15–20% 小費。",
};

const temperature: Conversion = {
  id: "temperature",
  us: { label: "華氏", symbol: "°F" },
  tw: { label: "攝氏", symbol: "°C" },
  a: 5 / 9,
  b: -160 / 9,
  formula: {
    usToTw: "°C = (°F − 32) × 5/9",
    twToUs: "°F = °C × 9/5 + 32",
  },
  examples: { us: [32, 72, 98.6], tw: [0, 25, 37] },
  allowNegative: true,
  note: temperatureNote,
};

const inch: Conversion = {
  id: "inch-cm",
  us: { label: "英吋", symbol: "inch" },
  tw: { label: "公分", symbol: "cm" },
  a: 2.54,
  b: 0,
  examples: { us: [1, 12, 60], tw: [10, 30, 100] },
  note: () =>
    "1 英吋差不多是大拇指最後一節的長度。美國的電視、螢幕尺寸與降雨量都用英吋。",
};

const foot: Conversion = {
  id: "foot-m",
  us: { label: "英尺", symbol: "ft" },
  tw: { label: "公尺", symbol: "m" },
  a: 0.3048,
  b: 0,
  examples: { us: [3, 5.5, 10], tw: [1, 2, 5] },
  note: () =>
    "美國人報身高會說「5 英尺 7 吋」。1 英尺就是一把 30 公分尺的長度，常用在天花板高度與房間大小。",
};

const mile: Conversion = {
  id: "mile-km",
  us: { label: "英里", symbol: "mile" },
  tw: { label: "公里", symbol: "km" },
  a: KM_PER_MILE,
  b: 0,
  examples: { us: [1, 26.2, 65], tw: [1, 42, 100] },
  note: () =>
    "美國高速公路速限多為 65–70 英里（約 105–113 公里）；全程馬拉松 26.2 英里約 42 公里。",
};

const poundKg: Conversion = {
  id: "pound-kg",
  us: { label: "磅", symbol: "lb" },
  tw: { label: "公斤", symbol: "kg" },
  a: 0.45359237,
  b: 0,
  examples: { us: [1, 50, 150], tw: [1, 25, 68] },
  note: () =>
    "美國超市的肉類蔬果、體重計、健身房啞鈴都用磅。1 磅大約是半公斤多一點。",
};

const poundJin: Conversion = {
  id: "pound-jin",
  us: { label: "磅", symbol: "lb" },
  tw: { label: "台斤", symbol: "台斤" },
  a: 0.45359237 / 0.6,
  b: 0,
  examples: { us: [1, 50, 150], tw: [1, 10, 30] },
  note: () =>
    "台斤是台灣傳統市場用的單位，1 台斤固定等於 600 公克。1 磅約等於 0.76 台斤。",
};

const ounce: Conversion = {
  id: "ounce-g",
  us: { label: "盎司", symbol: "oz" },
  tw: { label: "公克", symbol: "g" },
  a: 28.349523125,
  b: 0,
  examples: { us: [1, 8, 16], tw: [10, 100, 500] },
  note: () =>
    "這裡換算的是「重量盎司」；飲料杯上的 fl oz 是液體盎司（體積），兩者不同。16 盎司剛好是 1 磅。",
};

const gallon: Conversion = {
  id: "gallon-l",
  us: { label: "加侖", symbol: "gal" },
  tw: { label: "公升", symbol: "L" },
  a: L_PER_GALLON,
  b: 0,
  examples: { us: [1, 5, 15], tw: [1, 20, 50] },
  note: () =>
    "美式加侖（3.785 公升）比英式加侖（4.546 公升）小，美國一律用美式。一般轎車油箱約 12–16 加侖。",
};

const squareFeet: Conversion = {
  id: "sqft-ping",
  us: { label: "平方英尺", symbol: "sq ft" },
  tw: { label: "坪", symbol: "坪" },
  a: M2_PER_SQFT / M2_PER_PING,
  b: 0,
  examples: { us: [100, 800, 1500], tw: [10, 25, 50] },
  note: () =>
    "美國租屋、買房的面積標示用平方英尺。1 坪大約是兩塊榻榻米；800 平方英尺約 22.5 坪。",
};

const acre: Conversion = {
  id: "acre-ping",
  us: { label: "英畝", symbol: "acre" },
  tw: { label: "坪", symbol: "坪" },
  a: M2_PER_ACRE / M2_PER_PING,
  b: 0,
  examples: { us: [0.25, 1, 10], tw: [100, 1000, 5000] },
  note: () =>
    "美國的農地、學校、大片庭院用英畝。1 英畝約 1224 坪，差不多是 0.76 個美式足球場。",
};

const mpg: Conversion = {
  id: "mpg-kmpl",
  us: { label: "英里/加侖", symbol: "mpg" },
  tw: { label: "公里/公升", symbol: "km/L" },
  a: KM_PER_MILE / L_PER_GALLON,
  b: 0,
  examples: { us: [20, 30, 45], tw: [8, 12, 18] },
  note: () =>
    "mpg 是每加侖跑幾英里，km/L 是每公升跑幾公里，數字越大越省油。省油房車約 30–40 mpg。",
};

export const categories: Category[] = [
  {
    id: "currency",
    name: "貨幣",
    icon: "💵",
    description: "匯率・購物・旅費",
    conversions: [currency],
  },
  {
    id: "temperature",
    name: "溫度",
    icon: "🌡️",
    description: "天氣・冷氣・烤箱",
    conversions: [temperature],
  },
  {
    id: "length",
    name: "長度",
    icon: "📏",
    description: "身高・距離・尺寸",
    conversions: [inch, foot, mile],
  },
  {
    id: "weight",
    name: "重量",
    icon: "⚖️",
    description: "體重・食材・包裹",
    conversions: [poundKg, poundJin, ounce],
  },
  {
    id: "area",
    name: "面積",
    icon: "🏠",
    description: "租屋・買房・土地",
    conversions: [squareFeet, acre],
  },
  {
    id: "volume",
    name: "容量",
    icon: "🥛",
    description: "加油・牛奶・飲料",
    conversions: [gallon],
  },
  {
    id: "fuel",
    name: "油耗",
    icon: "⛽",
    description: "開車・租車",
    conversions: [mpg],
  },
];
