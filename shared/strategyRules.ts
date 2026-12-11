export const requiredStrategyFields = [
  "name", "symbol", "description", "buyConditions", "sellConditions",
  "stopLoss", "takeProfit", "riskPerTrade", "maxPositions", "dailyLoss", "maxDrawdown",
] as const;

export type StrategyDataLike = Partial<Record<(typeof requiredStrategyFields)[number], unknown>>;

export const strategyFieldSteps: Record<string, number> = {
  name: 0, language: 0, market: 0, symbol: 0, timeframe: 0, description: 0, writtenRules: 0,
  buyConditions: 1, sellConditions: 1, indicators: 1, candleConditions: 1, priceAction: 1, session: 1, newsFilter: 1, multiplePositions: 1, confirmation: 1,
  stopLoss: 2, takeProfit: 2, exitOpposite: 2, breakEven: 2, exitAfterTime: 2, partialClose: 2, closeBeforeSession: 2,
  riskPerTrade: 3, lotMethod: 3, maxPositions: 3, dailyLoss: 3, maxDrawdown: 3, maxConsecutiveLosses: 3, tradingDays: 3,
};

export function getMissingStrategyFields(data: StrategyDataLike): string[] {
  return requiredStrategyFields.filter((key) => !String(data[key] ?? "").trim());
}

export function getStrategyCompletion(data: StrategyDataLike): number {
  return Math.round(((requiredStrategyFields.length - getMissingStrategyFields(data).length) / requiredStrategyFields.length) * 100);
}

export function hasContradictoryRiskLimits(data: Pick<StrategyDataLike, "dailyLoss" | "maxDrawdown">): boolean {
  const daily = Number(data.dailyLoss);
  const drawdown = Number(data.maxDrawdown);
  return Number.isFinite(daily) && Number.isFinite(drawdown) && daily > 0 && drawdown > 0 && daily > drawdown;
}

export function getRiskValidationWarnings(data: StrategyDataLike & Record<string, unknown>): string[] {
  const warnings: string[] = [];
  for (const [field, label] of [["riskPerTrade", "المخاطرة لكل صفقة"], ["dailyLoss", "الحد اليومي للخسارة"], ["maxDrawdown", "أقصى تراجع"]] as const) {
    const raw = String(data[field] ?? "").trim().replace(/%$/, "");
    if (raw && (!Number.isFinite(Number(raw)) || Number(raw) <= 0)) warnings.push(`${label}: أدخل قيمة رقمية أكبر من صفر.`);
  }
  const positions = String(data.maxPositions ?? "").trim();
  if (positions && (!/^\d+$/.test(positions) || Number(positions) < 1)) warnings.push("أقصى المراكز: أدخل عددًا صحيحًا موجبًا.");
  if (hasContradictoryRiskLimits(data)) warnings.push("حد الخسارة اليومية يتجاوز أقصى التراجع المحدد.");
  return warnings;
}
