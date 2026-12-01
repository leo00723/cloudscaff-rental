const assert = require('node:assert/strict');
const { minimumHireEnd, returnHireEnd } = require('../functions/lib/minimum-hire');
const start = new Date('2026-10-29T00:00:00Z');
const item = { invoiceStart: start, invoiceEnd: new Date('2026-11-25T00:00:00Z'), billingMode: 'advance' };
assert.equal(returnHireEnd(item, 1).toISOString(), '2026-10-29T00:00:00.000Z');
assert.equal(returnHireEnd(item, 28).toISOString(), '2026-11-25T00:00:00.000Z');
const returned = new Date('2026-10-31T00:00:00Z');
assert.equal(returnHireEnd(item, 1) > returned, false, 'extended billing period is not minimum hire');
assert.equal(returnHireEnd(item, 28) > returned, true, 'real minimum hire still applies');
assert.equal(returnHireEnd({ ...item, billingMode: 'prorate' }, 28), null);
assert.equal(returnHireEnd({ ...item, isBillingCarryForward: true }, 28), null);
assert.equal(returnHireEnd({ invoiceStart: start }, '1').getTime(), start.getTime(), 'legacy rows use saved job terms');
for (const invalid of [undefined, null, 0, -1, 'invalid', Infinity]) {
  assert.equal(minimumHireEnd(start, invalid).getTime(), start.getTime());
}
assert.equal(start.toISOString(), '2026-10-29T00:00:00.000Z');
console.log('Minimum-hire regression checks passed.');

const fs = require('node:fs');
const ts = require('typescript');
const compiled = ts.transpileModule(fs.readFileSync('src/app/home/view-site/job-reference/delivery-billing-end.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const frontend = {};
new Function('exports', compiled)(frontend);
const { deliveryBillingEnd } = frontend;
assert.equal(deliveryBillingEnd(start, 1).toISOString(), '2026-10-29T00:00:00.000Z');
assert.equal(deliveryBillingEnd(start, 28).toISOString(), '2026-11-25T00:00:00.000Z');
assert.equal(deliveryBillingEnd(start, 1, returned).toISOString(), returned.toISOString());
assert.equal(deliveryBillingEnd(start, 28, returned).toISOString(), '2026-11-25T00:00:00.000Z');
assert.equal(deliveryBillingEnd(start, 28, returned, true).toISOString(), returned.toISOString());
assert.equal(deliveryBillingEnd(start, 1, new Date('2026-10-30T00:00:00Z')).toISOString(), '2026-10-30T00:00:00.000Z', 'shortening a preview does not retain its previous end');
console.log('Delivery billing regression checks passed.');

const { returnBillingEnd } = frontend;
let period = returnBillingEnd(start, returned, 28);
assert.equal(period.end.toISOString(), '2026-11-25T00:00:00.000Z');
assert.equal(period.minHireApplied, true);
period = returnBillingEnd(start, returned, 1);
assert.equal(period.end.toISOString(), returned.toISOString(), 'reset minimum removes old 28-day return charge');
assert.equal(period.minHireApplied, false);
assert.equal(returnBillingEnd(start, start, 1).end.getTime(), start.getTime(), 'same-day return bills one inclusive day');
assert.equal(returnBillingEnd(start, returned, 28, true).end.getTime(), returned.getTime(), 'carry-forward never restarts minimum');
console.log('Existing return recalculation regression checks passed.');
