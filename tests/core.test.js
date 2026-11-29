const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../app/src/main/assets/core.js');

const NNBSP = ' ';

test('parseNumber accepts French decimals and spaces', () => {
  assert.equal(Core.parseNumber('11 000,50'), 11000.5);
  assert.equal(Core.parseNumber(' 61 '), 61);
  assert.equal(Core.parseNumber(42), 42);
});

test('parseNumber returns NaN for empty or invalid input', () => {
  assert.ok(Number.isNaN(Core.parseNumber('')));
  assert.ok(Number.isNaN(Core.parseNumber(null)));
  assert.ok(Number.isNaN(Core.parseNumber('abc')));
});

test('amount treats invalid input as zero', () => {
  assert.equal(Core.amount('abc'), 0);
  assert.equal(Core.amount(''), 0);
  assert.equal(Core.amount('12,5'), 12.5);
});

test('round2 rounds to the cent', () => {
  assert.equal(Core.round2(180.327868), 180.33);
  assert.equal(Core.round2(45.084), 45.08);
});

test('formatMoney groups thousands with a narrow no-break space', () => {
  assert.equal(Core.formatMoney(11000), `11${NNBSP}000,00`);
  assert.equal(Core.formatMoney(1234567.891), `1${NNBSP}234${NNBSP}567,89`);
  assert.equal(Core.formatMoney(999), '999,00');
  assert.equal(Core.formatMoney(-1500), `-1${NNBSP}500,00`);
});

test('formatInput and formatPlain use a decimal comma', () => {
  assert.equal(Core.formatInput(180.327), '180,33');
  assert.equal(Core.formatInput(5), '5,00');
  assert.equal(Core.formatPlain(1.25), '1,25');
  assert.equal(Core.formatPlain(61), '61');
});

test('formatPercent shows one decimal under 10 % and none above', () => {
  assert.equal(Core.formatPercent(1 / 61), '1,6');
  assert.equal(Core.formatPercent(0.5), '50');
  assert.equal(Core.formatPercent(1), '100');
});

test('formatDate turns an ISO day into dd/mm/yyyy', () => {
  assert.equal(Core.formatDate('2026-11-29'), '29/11/2026');
});

test('isoDay uses the local calendar day, not UTC', () => {
  const lateEvening = new Date(2026, 10, 29, 23, 30);
  assert.equal(Core.isoDay(lateEvening), '2026-11-29');
  const earlyMorning = new Date(2026, 10, 29, 0, 15);
  assert.equal(Core.isoDay(earlyMorning), '2026-11-29');
});

test('crew share: 11 000 DH over 61 parts', () => {
  const unit = Core.unitValue(11000, 61);
  assert.equal(Core.formatInput(unit), '180,33');
  assert.equal(Core.formatMoney(unit * 0.25), '45,08');
  assert.equal(Core.formatMoney(unit * 1.5), '270,49');
  assert.equal(Core.formatMoney(unit * 5), '901,64');
});

test('unitValue is zero when total or parts are missing', () => {
  assert.equal(Core.unitValue(0, 61), 0);
  assert.equal(Core.unitValue(11000, 0), 0);
  assert.equal(Core.unitValue(NaN, 61), 0);
  assert.equal(Core.unitValue(-5, 61), 0);
});

test('totalFromUnit recomputes the total when the part value is edited', () => {
  assert.equal(Core.totalFromUnit(200, 61), 12200);
  assert.equal(Core.totalFromUnit(180.33, 61), 11000.13);
});

test('shareFraction is capped at the whole cake', () => {
  assert.equal(Core.shareFraction(1, 4), 0.25);
  assert.equal(Core.shareFraction(5, 3), 1);
  assert.equal(Core.shareFraction(1, 0), 0);
});

test('fishTotal sums boxes times price and ignores incomplete lines', () => {
  const fish = [
    { name: 'Sardine', boxes: '120', price: '85,5' },
    { name: 'Maquereau', boxes: '10', price: '' },
    { name: '', boxes: 'x', price: '40' },
    { name: 'Anchois', boxes: '2', price: '150' }
  ];
  assert.equal(Core.fishTotal(fish), 120 * 85.5 + 2 * 150);
  assert.equal(Core.fishTotal([]), 0);
});

test('expensesTotal sums expense amounts', () => {
  assert.equal(Core.expensesTotal([{ name: 'Glace', amount: 400 }, { name: 'Repas', amount: 250.5 }]), 650.5);
  assert.equal(Core.expensesTotal([]), 0);
});

test('splitEqual gives Patron, Bahria and Gazoil a third each', () => {
  assert.deepEqual(Core.splitEqual(9000), [3000, 3000, 3000]);
});

test('editing Patron or Bahria keeps both equal and Gazoil takes the rest', () => {
  assert.deepEqual(Core.splitAfterEdit(9000, 0, 3500), [3500, 3500, 2000]);
  assert.deepEqual(Core.splitAfterEdit(9000, 1, 4000), [4000, 4000, 1000]);
});

test('editing Gazoil splits the rest equally between Patron and Bahria', () => {
  assert.deepEqual(Core.splitAfterEdit(9000, 2, 1000), [4000, 4000, 1000]);
});

test('split always adds back up to the net amount', () => {
  for (const [i, v] of [[0, 1234.56], [1, 99], [2, 3333.33]]) {
    const s = Core.splitAfterEdit(10000, i, v);
    assert.ok(Math.abs(s[0] + s[1] + s[2] - 10000) < 1e-9);
    assert.equal(s[0], s[1]);
  }
});

test('newestFirst sorts by date, then by id, newest first', () => {
  const trips = [
    { id: 'a1', date: '2026-11-01' },
    { id: 'b2', date: '2026-11-03' },
    { id: 'b1', date: '2026-11-03' },
    { id: 'c1', date: '2026-10-20' }
  ];
  assert.deepEqual(trips.sort(Core.newestFirst).map(t => t.id), ['b2', 'b1', 'a1', 'c1']);
});

test('core.js attaches to the page as window.Core when there is no module system', () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '../app/src/main/assets/core.js'), 'utf8');
  const page = {};
  vm.runInNewContext(src, page);
  assert.equal(typeof page.Core.formatMoney, 'function');
});

test('cleanBoatName trims, collapses spaces and caps the length', () => {
  assert.equal(Core.cleanBoatName('  Ibn   Malek \n'), 'Ibn Malek');
  assert.equal(Core.cleanBoatName(''), '');
  assert.equal(Core.cleanBoatName(null), '');
  assert.equal(Core.cleanBoatName('x'.repeat(50)).length, 30);
});
