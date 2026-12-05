import { test } from "node:test";
import assert from "node:assert/strict";
import { employerCost, gratuityPayout, incomeTaxNewRegime, payroll, takeHome } from "../src/index.js";

test("PF is capped at the ₹25,000 wage ceiling by default", () => {
  const r = employerCost(100000); // wages ₹50,000
  assert.equal(r.wages, 50000);
  assert.equal(r.pfWages, 25000);
  assert.equal(r.pf, 3000);
  assert.equal(r.esi, 0);
  assert.equal(r.bonus, 0);
});

test("PF on full wages when the employer opts in", () => {
  assert.equal(employerCost(100000, { pfOnFullWages: true }).pf, 6000);
});

test("ESI and statutory bonus apply at low salaries", () => {
  const r = employerCost(20000);
  assert.equal(r.esi, 650);
  assert.equal(r.bonus, 583);
});

test("gratuity accrues at about 4.81% of wages", () => {
  assert.equal(employerCost(100000).gratuity, 2404);
});

test("no income tax up to ₹12.75 lakh salary (₹12 lakh taxable + standard deduction)", () => {
  assert.equal(incomeTaxNewRegime(1275000).total, 0);
});

test("marginal relief just above ₹12 lakh taxable", () => {
  assert.equal(incomeTaxNewRegime(1285000).tax, 10000);
});

test("slab tax at ₹18 lakh salary", () => {
  // taxable 17.25L: 20k + 40k + 60k + 25% of... (4-8:20k, 8-12:40k, 12-16:60k, 16-17.25:25k) = 145,000
  assert.equal(incomeTaxNewRegime(1800000).tax, 145000);
  assert.equal(incomeTaxNewRegime(1800000).total, 150800);
});

test("take-home deducts PF, PT and TDS", () => {
  const r = takeHome(150000);
  assert.equal(r.pf, 3000);
  assert.equal(r.professionalTax, 200);
  assert.equal(r.takeHome, 150000 - r.deductions);
});

test("gratuity payout needs 5 years, or 1 year for fixed-term", () => {
  assert.equal(gratuityPayout(50000, 4), 0);
  assert.equal(gratuityPayout(50000, 5), 144231);
  assert.equal(gratuityPayout(50000, 1, { fixedTerm: true }), 28846);
});

test("payroll returns monthly and annual totals", () => {
  const r = payroll(100000);
  assert.equal(r.annual.gross, 1200000);
  assert.ok(r.monthly.employerCost > 100000);
});
