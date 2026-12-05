/**
 * india-payroll-calculator
 *
 * Employer cost, employee deductions and take-home pay for salaried employees
 * in India, after the Labour Codes (in force 21 November 2025) and the PF wage
 * ceiling increase to ₹25,000 a month (17 September 2026).
 *
 * All amounts are in rupees. Monthly amounts unless the name says "annual".
 * Zero dependencies. Works in Node 18+ and in the browser (ES module).
 *
 * This is an estimate for planning, not payroll or tax advice. State rules
 * (Professional Tax, Labour Welfare Fund) and your salary structure change the result.
 */

export const RATES = Object.freeze({
  /** Statutory PF wage ceiling per month (S.O. 5109(E), from 17 Sep 2026; was ₹15,000). */
  pfWageCeiling: 25000,
  /** Employer PF (EPF + EPS) and employee PF, % of PF wages. */
  pfEmployer: 0.12,
  pfEmployee: 0.12,
  /** Of the employer's 12%, 8.33% goes to the pension scheme (EPS), on wages up to the ceiling. */
  eps: 0.0833,
  /** Employees' Deposit Linked Insurance and PF admin charges, % of PF wages (employer). */
  edli: 0.005,
  pfAdmin: 0.005,
  /** ESI applies when gross pay is at or below this, per month. */
  esiThreshold: 21000,
  esiEmployer: 0.0325,
  esiEmployee: 0.0075,
  /** Statutory bonus: eligible at wages ≤ ₹21,000/month, calculated on ₹7,000 (or the minimum wage, if higher). */
  bonusWageLimit: 21000,
  bonusCalculationWage: 7000,
  bonusMinRate: 0.0833,
  /** Gratuity accrues at 15 days' wages per year: 15/26 of a month ≈ 4.81% of wages. */
  gratuityAccrual: 15 / 26 / 12,
  /** Code on Wages: basic + DA must be at least 50% of total pay. */
  minWageShare: 0.5,
});

const round = (n) => Math.round(n);

/**
 * "Wages" under the Code on Wages: basic + dearness allowance.
 * If exclusions (HRA, allowances, etc.) exceed 50% of total pay, the excess counts as wages.
 */
export function wagesFor(grossMonthly, basicShare = RATES.minWageShare) {
  return grossMonthly * Math.max(basicShare, RATES.minWageShare);
}

/** PF wages: wages capped at the ceiling, unless the employer contributes on full wages. */
export function pfWagesFor(wages, { pfOnFullWages = false } = {}) {
  return pfOnFullWages ? wages : Math.min(wages, RATES.pfWageCeiling);
}

/**
 * Employer statutory costs for one month.
 * @param {number} grossMonthly gross monthly salary (₹)
 * @param {object} [opts]
 * @param {number} [opts.basicShare=0.5] basic + DA as a share of gross (min 0.5 under the Labour Codes)
 * @param {boolean} [opts.pfOnFullWages=false] contribute PF on full wages instead of the ₹25,000 ceiling
 * @param {number} [opts.bonusRate=0.0833] statutory bonus rate for eligible employees (8.33% to 20%)
 * @param {number} [opts.healthInsuranceMonthly=0] group health insurance premium per month, if any
 */
export function employerCost(grossMonthly, opts = {}) {
  const { basicShare, pfOnFullWages = false, bonusRate = RATES.bonusMinRate, healthInsuranceMonthly = 0 } = opts;
  const wages = wagesFor(grossMonthly, basicShare);
  const pfWages = pfWagesFor(wages, { pfOnFullWages });

  const pf = pfWages * RATES.pfEmployer;
  const edli = Math.min(wages, RATES.pfWageCeiling) * RATES.edli;
  const pfAdmin = pfWages * RATES.pfAdmin;
  const esi = grossMonthly <= RATES.esiThreshold ? grossMonthly * RATES.esiEmployer : 0;
  const bonus = wages <= RATES.bonusWageLimit ? RATES.bonusCalculationWage * bonusRate : 0;
  const gratuity = wages * RATES.gratuityAccrual;

  const lines = {
    pf: round(pf),
    edli: round(edli),
    pfAdmin: round(pfAdmin),
    esi: round(esi),
    bonus: round(bonus),
    gratuity: round(gratuity),
    healthInsurance: round(healthInsuranceMonthly),
  };
  const total = Object.values(lines).reduce((a, b) => a + b, 0);
  return { wages: round(wages), pfWages: round(pfWages), ...lines, total, totalCost: round(grossMonthly) + total };
}

/**
 * Income tax under the new regime (default from FY 2025-26; slabs from Budget 2025).
 * Includes the ₹75,000 standard deduction for salaried employees, the section 87A rebate
 * (no tax up to ₹12 lakh taxable income), marginal relief just above ₹12 lakh, and 4% cess.
 * Surcharge (income above ₹50 lakh) is not included. Check for later budget changes.
 * @param {number} annualGross annual gross salary (₹)
 */
export function incomeTaxNewRegime(annualGross, { standardDeduction = 75000 } = {}) {
  const taxable = Math.max(0, annualGross - standardDeduction);
  const slabs = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.1],
    [1600000, 0.15],
    [2000000, 0.2],
    [2400000, 0.25],
    [Infinity, 0.3],
  ];
  let tax = 0;
  let lower = 0;
  for (const [upper, rate] of slabs) {
    if (taxable > lower) tax += (Math.min(taxable, upper) - lower) * rate;
    lower = upper;
  }
  if (taxable <= 1200000) tax = 0; // section 87A rebate
  else tax = Math.min(tax, taxable - 1200000); // marginal relief
  return { taxable: round(taxable), tax: round(tax), cess: round(tax * 0.04), total: round(tax * 1.04) };
}

/**
 * Employee deductions and take-home pay for one month.
 * @param {number} grossMonthly gross monthly salary (₹)
 * @param {object} [opts] same as employerCost, plus professionalTaxMonthly (default ₹200, varies by state)
 */
export function takeHome(grossMonthly, opts = {}) {
  const { basicShare, pfOnFullWages = false, professionalTaxMonthly = 200 } = opts;
  const wages = wagesFor(grossMonthly, basicShare);
  const pfWages = pfWagesFor(wages, { pfOnFullWages });
  const pf = round(pfWages * RATES.pfEmployee);
  const esi = round(grossMonthly <= RATES.esiThreshold ? grossMonthly * RATES.esiEmployee : 0);
  const tds = round(incomeTaxNewRegime(grossMonthly * 12).total / 12);
  const pt = round(professionalTaxMonthly);
  const deductions = pf + esi + tds + pt;
  return { gross: round(grossMonthly), pf, esi, professionalTax: pt, incomeTax: tds, deductions, takeHome: round(grossMonthly) - deductions };
}

/**
 * Gratuity payable at exit: 15 days' wages for each completed year of service
 * (a part year over 6 months counts as a full year). Payable after 5 years of
 * continuous service, or after 1 year for fixed-term employees.
 */
export function gratuityPayout(lastWagesMonthly, yearsOfService, { fixedTerm = false } = {}) {
  const eligible = yearsOfService >= (fixedTerm ? 1 : 5);
  if (!eligible) return 0;
  const years = Math.floor(yearsOfService) + (yearsOfService % 1 > 0.5 ? 1 : 0);
  return round((lastWagesMonthly * 15 * years) / 26);
}

/** Everything at once: the employer's cost, the employee's take-home, as monthly and annual figures. */
export function payroll(grossMonthly, opts = {}) {
  const employer = employerCost(grossMonthly, opts);
  const employee = takeHome(grossMonthly, opts);
  return {
    monthly: { gross: round(grossMonthly), employerCost: employer.totalCost, takeHome: employee.takeHome },
    annual: { gross: round(grossMonthly * 12), employerCost: employer.totalCost * 12, takeHome: employee.takeHome * 12 },
    employer,
    employee,
  };
}

export default payroll;
