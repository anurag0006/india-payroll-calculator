# India Payroll Calculator: PF, ESI, Gratuity, Income Tax & Take-Home Pay (2026)

A free, open-source India payroll calculator for 2026. Give it a monthly gross salary and it returns the employer's total cost (PF, EDLI, ESI, statutory bonus, gratuity) and the employee's take-home pay after PF, Professional Tax and income tax under the new regime. It follows India's Labour Codes (in force since 21 November 2025) and the PF wage ceiling of ₹25,000 a month (from 17 September 2026).

**[Try the live calculator →](https://anurag0006.github.io/india-payroll-calculator/)** · For the full cost of an employee in USD, GBP, CAD or AUD, see the [EOR cost calculator](https://anuragkamboj.com/employer-of-record-india/cost) .

Zero dependencies · ES module · Node 18+ and browsers · MIT licensed

## Example results

Basic + DA at 50% of gross, PF capped at the ₹25,000 ceiling, Professional Tax ₹200 a month, no health insurance.

| Monthly gross | Employer statutory cost | Employer's total cost | Employee deductions | Take-home pay |
|---|---|---|---|---|
| ₹20,000 | ₹3,014 | ₹23,014 | ₹1,550 | ₹18,450 |
| ₹50,000 | ₹4,452 | ₹54,452 | ₹3,200 | ₹46,800 |
| ₹1,00,000 | ₹5,654 | ₹1,05,654 | ₹3,200 | ₹96,800 |
| ₹1,50,000 | ₹6,856 | ₹1,56,856 | ₹15,767 | ₹1,34,233 |
| ₹3,00,000 | ₹10,462 | ₹3,10,462 | ₹58,450 | ₹2,41,550 |

## Install

```bash
npm install github:anurag0006/india-payroll-calculator
```

Or copy [`src/index.js`](src/index.js) into your project. It's one file.

## Usage

```js
import { payroll, employerCost, takeHome, incomeTaxNewRegime, gratuityPayout } from "india-payroll-calculator";

const r = payroll(100000); // ₹1 lakh gross a month
r.monthly;  // { gross: 100000, employerCost: 105654, takeHome: 96800 }
r.employer; // { wages, pfWages, pf, edli, pfAdmin, esi, bonus, gratuity, healthInsurance, total, totalCost }
r.employee; // { gross, pf, esi, professionalTax, incomeTax, deductions, takeHome }

employerCost(100000, { pfOnFullWages: true, healthInsuranceMonthly: 1250 });
takeHome(150000, { professionalTaxMonthly: 200 });
incomeTaxNewRegime(1800000);              // { taxable: 1725000, tax: 145000, cess: 5800, total: 150800 }
gratuityPayout(50000, 5);                 // ₹1,44,231 after 5 years
gratuityPayout(50000, 1, { fixedTerm: true }); // fixed-term employees qualify after 1 year
```

### Options

| Option | Default | What it does |
|---|---|---|
| `basicShare` | `0.5` | Basic + DA as a share of gross. Can't go below 50% under the Code on Wages. |
| `pfOnFullWages` | `false` | Contribute PF on full wages instead of capping at ₹25,000. |
| `bonusRate` | `0.0833` | Statutory bonus rate for eligible employees (8.33% to 20%). |
| `healthInsuranceMonthly` | `0` | Group health insurance premium the employer pays each month. |
| `professionalTaxMonthly` | `200` | Professional Tax; varies by state (maximum ₹2,500 a year). |

## Rates used (December 2026)

| Item | Rule | Paid by |
|---|---|---|
| Wages for PF and gratuity | Basic + DA, at least 50% of total pay (Code on Wages) | – |
| Provident Fund (EPF + EPS) | 12% of PF wages; ceiling ₹25,000 a month | Employer and employee, 12% each |
| EDLI + PF admin | 0.5% + 0.5% of PF wages | Employer |
| ESI | 3.25% employer, 0.75% employee, if gross ≤ ₹21,000 a month | Both |
| Statutory bonus | 8.33% to 20% of ₹7,000, if wages ≤ ₹21,000 a month | Employer |
| Gratuity | 15 days' wages per year of service (≈4.81% of wages a month); after 5 years, or 1 year for fixed-term employees | Employer |
| Income tax | New regime slabs: 0% to ₹4L, 5% to ₹8L, 10% to ₹12L, 15% to ₹16L, 20% to ₹20L, 25% to ₹24L, 30% above; ₹75,000 standard deduction; 87A rebate up to ₹12L taxable with marginal relief; 4% cess | Employee |
| Professional Tax | State-specific, up to ₹2,500 a year | Employee |

Not included: income tax surcharge (above ₹50 lakh), old tax regime, Labour Welfare Fund (small, state-specific), leave encashment and overtime.

## FAQ

**How is PF calculated in India in 2026?**
At 12% of "PF wages" from both the employer and the employee. PF wages are basic + DA, which must be at least half of total pay under the Labour Codes, and the mandatory contribution is capped at wages of ₹25,000 a month (₹3,000 each side). Employers can choose to contribute on full wages.

**What's the employer's cost on top of salary in India?**
For most professional salaries, about 5 to 8% of gross for PF, EDLI, admin and gratuity, plus health insurance if offered. Below ₹21,000 a month, ESI and statutory bonus push it to about 15%.

**How much gratuity will an employee get?**
15/26 of the last month's wages for each completed year of service, after 5 years (1 year for fixed-term employees). Use `gratuityPayout()`.

**Is this payroll or tax advice?**
No. It's a planning estimate. Payroll depends on your salary structure, state and the latest notifications. Check with a payroll provider or chartered accountant before you pay anyone.

## Hiring in India from abroad?

If you're a company in the US, UK, Canada or Australia hiring in India, these guides go further:

- [EOR India cost and pricing](https://anuragkamboj.com/employer-of-record-india/cost): the full cost of employing someone in India, with a calculator in your currency
- [India labour law for foreign employers](https://anuragkamboj.com/employer-of-record-india/labour-law): notice periods, termination, leave and the 2025 Labour Codes

## Contributing

Rates change. If a ceiling, slab or rule has moved, open an issue or a pull request with the notification or source, and add a test in [`test/index.test.js`](test/index.test.js). Run tests with `npm test`.

## Maintained by

[Anurag Kamboj](https://anuragkamboj.com/about) (IIT BHU) and [Anurag Kamboj Digitals](https://anuragkamboj.com/employer-of-record-india), an employer of record in India for companies in the US, UK, Canada and Australia.

MIT License.
