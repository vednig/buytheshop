import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateAcquisitionIntelligence,
  calculateAis,
  calculateRisk,
  calculateScenarios,
  demoAcquisition,
} from "./acquisition-intelligence.js";

test("scenarios expose conservative retained-profit assumptions and cash yields", () => {
  const scenarios = calculateScenarios(demoAcquisition);
  assert.deepEqual(scenarios.map((scenario) => scenario.profitRetention), [0.7, 0.85, 1]);
  assert.deepEqual(scenarios.map((scenario) => scenario.monthlyProfit), [5600, 6800, 8000]);
  assert.equal(scenarios[1].annualProfit, 81600);
  assert.equal(scenarios[1].annualRoi, 0.34);
  assert.equal(scenarios[1].paybackMonths, 240000 / 6800);
  assert.ok(scenarios[0].annualRoi < scenarios[1].annualRoi);
  assert.ok(scenarios[1].annualRoi < scenarios[2].annualRoi);
});

test("zero profit has zero yield and no finite payback", () => {
  const scenarios = calculateScenarios({ ...demoAcquisition, monthlyProfit: 0 });
  for (const scenario of scenarios) {
    assert.equal(scenario.annualRoi, 0);
    assert.equal(scenario.paybackMonths, null);
  }
});

test("risk is a weighted, bounded heuristic and AIS responds to risk and price", () => {
  const risk = calculateRisk(demoAcquisition);
  assert.ok(risk.score >= 0 && risk.score <= 100);
  assert.ok(Math.abs(risk.factors.reduce((sum, factor) => sum + factor.weight, 0) - 1) < 1e-10);
  assert.equal(risk.score, risk.factors.reduce((sum, factor) => sum + factor.score * factor.weight, 0));
  const riskier = { ...demoAcquisition, topCustomerRevenueShare: 0.9 };
  assert.ok(calculateRisk(riskier).score > risk.score);
  assert.ok(calculateAis(riskier) < calculateAis(demoAcquisition));
  assert.ok(calculateAis({ ...demoAcquisition, askingPrice: 480000 }) < calculateAis(demoAcquisition));
  assert.ok(calculateAis(demoAcquisition) >= 0 && calculateAis(demoAcquisition) <= 100);
});

test("the combined result agrees with its standalone calculations", () => {
  const result = calculateAcquisitionIntelligence(demoAcquisition);
  assert.deepEqual(result.scenarios, calculateScenarios(demoAcquisition));
  assert.deepEqual(result.risk, calculateRisk(demoAcquisition));
  assert.equal(result.ais, calculateAis(demoAcquisition));
});

test("invalid or impossible financial inputs are rejected", () => {
  for (const input of [
    {},
    { ...demoAcquisition, askingPrice: 0 },
    { ...demoAcquisition, monthlyRevenue: 0 },
    { ...demoAcquisition, monthlyProfit: -1 },
    { ...demoAcquisition, monthlyProfit: 30001 },
    { ...demoAcquisition, ownerHoursPerWeek: Infinity },
    { ...demoAcquisition, topCustomerRevenueShare: 1.1 },
    { ...demoAcquisition, monthlyRevenueVolatility: NaN },
  ]) {
    assert.throws(() => calculateAcquisitionIntelligence(input), RangeError);
  }
});
