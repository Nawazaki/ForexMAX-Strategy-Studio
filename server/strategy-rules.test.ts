import { describe, expect, it } from "vitest";
import { getMissingStrategyFields, getStrategyCompletion, hasContradictoryRiskLimits, strategyFieldSteps } from "../shared/strategyRules";

const complete = { name:"Test", symbol:"EURUSD", description:"rule", buyConditions:"a", sellConditions:"b", stopLoss:"10", takeProfit:"20", riskPerTrade:"1", maxPositions:"1", dailyLoss:"2", maxDrawdown:"8" };

describe("strategy completeness and fixed validation", () => {
  it("measures populated required fields only", () => {
    expect(getMissingStrategyFields(complete)).toEqual([]);
    expect(getStrategyCompletion(complete)).toBe(100);
    expect(getStrategyCompletion({ ...complete, symbol:" " })).toBe(91);
  });
  it("does not treat quality or profitability as completeness", () => {
    expect(getStrategyCompletion({ ...complete, buyConditions:"uncertain", description:"rough idea" })).toBe(100);
  });
  it("detects an explicit loss limit that exceeds the drawdown limit", () => {
    expect(hasContradictoryRiskLimits({ dailyLoss:"10", maxDrawdown:"5" })).toBe(true);
    expect(hasContradictoryRiskLimits({ dailyLoss:"2", maxDrawdown:"5" })).toBe(false);
  });
  it("maps every required field to its wizard section for direct correction", () => {
    for (const field of ["name", "symbol", "description"]) expect(strategyFieldSteps[field]).toBe(0);
    for (const field of ["buyConditions", "sellConditions"]) expect(strategyFieldSteps[field]).toBe(1);
    for (const field of ["stopLoss", "takeProfit"]) expect(strategyFieldSteps[field]).toBe(2);
    for (const field of ["riskPerTrade", "maxPositions", "dailyLoss", "maxDrawdown"]) expect(strategyFieldSteps[field]).toBe(3);
  });
});
