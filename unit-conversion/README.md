# 美制單位換算 · US ↔ Taiwan Unit Converter

專為**在美國生活、旅遊的台灣人**設計的單位換算網頁。採用三步驟流程，
支援**雙向換算**，並附上台灣人看得懂的貼心說明。介面為繁體中文，
針對 iPhone 瀏覽器最佳化。

## 使用流程

1. **選擇換算方向** — 美國單位 → 台灣單位，或 台灣單位 → 美國單位
2. **選擇單位類別** — 貨幣／溫度／長度／重量／面積／容量／油耗
3. **輸入數值** — 邊打字邊顯示結果，包含輸入值、換算結果與公式

完成輸入後才會顯示結果。每個步驟都可點上方的步驟列回頭修改。

## 支援的換算

| 類別 | 換算（皆可雙向） |
| ---- | ---- |
| 貨幣 | 美元 USD ↔ 新台幣 TWD（固定參考匯率 1 USD = 32.5 TWD） |
| 溫度 | 華氏 °F ↔ 攝氏 °C |
| 長度 | 英吋 ↔ 公分、英尺 ↔ 公尺、英里 ↔ 公里 |
| 重量 | 磅 ↔ 公斤、磅 ↔ 台斤、盎司 ↔ 公克 |
| 面積 | 平方英尺 ↔ 坪、英畝 ↔ 坪 |
| 容量 | 加侖 ↔ 公升 |
| 油耗 | mpg ↔ km/L |

## 特色

- ⚡ 即時換算（邊打字邊顯示）
- 🔁 雙向換算，並可在第三步一鍵「⇅ 反轉方向」
- 📐 每筆結果都顯示換算基準／公式（例如 `1 mile = 1.609 km`、`°C = (°F − 32) × 5/9`）
- 💡 Taiwanese-friendly 的貼心說明
- 📱 行動優先、乾淨簡潔，為 iPhone 開啟網頁最佳化
- 🔒 純前端，無後端，資料不離開裝置

## 技術

Next.js 15（App Router）、TypeScript、React 19、Tailwind CSS 3。

## 開始使用

```bash
npm install
npm run dev
```

開啟 http://localhost:3000 即可看到。

```bash
npm run build   # 建立正式版本
npm run start   # 啟動正式版本伺服器
```

## 專案結構

```
app/
  layout.tsx                       根 layout 與 metadata（iPhone viewport）
  page.tsx                         流程協調：步驟狀態、方向切換
  globals.css                      Tailwind 與全域樣式
components/
  StepIndicator.tsx                三步驟麵包屑導覽
  ConversionDirectionSelector.tsx  第一步：選方向
  UnitTypeSelector.tsx             第二步：選類別
  ConversionInput.tsx              第三步：選換算項目 + 輸入數值
  ConversionResult.tsx             結果：輸入值、換算結果、公式、說明
lib/
  conversions.ts                   換算資料與邏輯
```

## 雙向換算的設計

每筆換算只定義一次，存成 US 與 Taiwan 單位之間的**仿射關係**：

```
twValue = a × usValue + b
```

`convert()` 依方向正向或反向套用同一組 `a`、`b`，**完全不重複撰寫反向換算邏輯**。
線性換算 `b = 0`；溫度為 `a = 5/9`、`b = -160/9`，並另附明確公式字串。

貨幣（USD ↔ TWD）走同一套模型：`a = USD_TWD_RATE`、`b = 0`。匯率集中存在
`lib/conversions.ts` 的 `USD_TWD_RATE` 常數，未來只要改這個值即可更新匯率。

新增換算只需在 `lib/conversions.ts` 定義一個 `Conversion`（填入 `a`、`b`）
並加進對應的 `categories`，雙向、公式、範例值即自動運作。
