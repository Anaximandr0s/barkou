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

const trip = (id, date, exp, fish = [], title = '') => ({ id, date, title, exp, fish, split: [0, 0, 0] });

test('nameKey ignores case, accents, spaces and a final s or x', () => {
  for (const s of ['Taxe', ' taxe ', 'TAXES', 'Taxe ']) assert.equal(Core.nameKey(s), 'taxe');
  assert.equal(Core.nameKey('Appât'), Core.nameKey('appat'));
  assert.equal(Core.nameKey('Huile   moteur'), 'huile moteur');
  assert.equal(Core.nameKey('Gaz'), 'gaz');
  assert.equal(Core.nameKey(null), '');
});

test('editDistance counts letter changes', () => {
  assert.equal(Core.editDistance('gasoil', 'gazoil'), 1);
  assert.equal(Core.editDistance('glace', 'glace'), 0);
  assert.equal(Core.editDistance('', 'abc'), 3);
});

test('periodStart goes back 1, 6 or 12 months; all time has no start', () => {
  const today = new Date(2026, 11, 1);
  assert.equal(Core.periodStart('m1', today), '2026-11-01');
  assert.equal(Core.periodStart('m6', today), '2026-06-01');
  assert.equal(Core.periodStart('y1', today), '2025-12-01');
  assert.equal(Core.periodStart('all', today), '');
});

test('inPeriod keeps trips on or after the start day', () => {
  const trips = [trip('a', '2026-10-31', []), trip('b', '2026-11-01', []), trip('c', '2026-11-30', [])];
  const today = new Date(2026, 11, 1);
  assert.deepEqual(Core.inPeriod(trips, 'm1', today).map(t => t.id), ['b', 'c']);
  assert.equal(Core.inPeriod(trips, 'all', today).length, 3);
});

test('groupLines adds up expenses written in different ways', () => {
  const trips = [
    trip('a', '2026-11-01', [{ name: 'Taxe', amount: 100 }, { name: 'Glace', amount: 50 }]),
    trip('b', '2026-11-05', [{ name: 'taxes', amount: 120 }, { name: 'Taxe', amount: 30 }]),
    trip('c', '2026-11-03', [{ name: 'Glace', amount: 0 }])
  ];
  const groups = Core.groupLines(trips, 'exp');
  assert.deepEqual(groups.map(g => [g.label, g.total, g.items.length]), [['Taxe', 250, 3], ['Glace', 50, 1]]);
  assert.deepEqual(groups[0].items.map(i => i.id), ['b', 'b', 'a']);
  assert.deepEqual(groups[0].spellings, { Taxe: 2, taxes: 1 });
});

test('groupLines totals fish by type, with boxes, and names unnamed fish', () => {
  const trips = [
    trip('a', '2026-11-01', [], [{ name: 'Sardine', boxes: '10', price: '100' }, { name: '', boxes: '2', price: '50' }]),
    trip('b', '2026-11-02', [], [{ name: 'sardine', boxes: '5', price: '80' }, { name: 'Anchois', boxes: '', price: '90' }])
  ];
  const groups = Core.groupLines(trips, 'fish');
  assert.deepEqual(groups.map(g => [g.label, g.total, g.boxes]), [['Sardine', 1400, 15], [Core.NO_NAME, 100, 2]]);
  assert.deepEqual(Core.groupLines([{ id: 'x', date: '2026-11-01' }], 'exp'), []);
});

test('suggestNames lists used names, most used first, and matches what is typed', () => {
  const trips = [
    trip('a', '2026-11-01', [{ name: 'Gazoil', amount: 900 }, { name: 'Taxe', amount: 100 }]),
    trip('b', '2026-11-02', [{ name: 'Taxe', amount: 100 }, { name: 'Glace', amount: 50 }])
  ];
  assert.deepEqual(Core.suggestNames('', trips, 'exp', 2).matches.map(g => g.label), ['Taxe', 'Gazoil']);
  assert.deepEqual(Core.suggestNames('taxs', trips, 'exp', 6).matches.map(g => g.label), ['Taxe']);
  assert.deepEqual(Core.suggestNames('la', trips, 'exp', 6).matches.map(g => g.label), ['Glace']);
});

test('suggestNames offers close spellings when nothing matches', () => {
  const trips = [trip('a', '2026-11-01', [{ name: 'Gazoil', amount: 900 }])];
  const s = Core.suggestNames('gasoill', trips, 'exp', 6);
  assert.deepEqual(s.matches, []);
  assert.deepEqual(s.maybe.map(g => g.label), ['Gazoil']);
  assert.deepEqual(Core.suggestNames('gaz', trips, 'exp', 6).maybe, []);
  assert.deepEqual(Core.suggestNames('gazoil', trips, 'exp', 6).maybe, []);
  assert.deepEqual(Core.suggestNames('', [trip('b', '2026-11-01', [], [{ name: '', boxes: '1', price: '1' }])], 'fish', 6).matches, []);
});

test('renameLines merges two spellings in every trip without changing the input', () => {
  const trips = [
    trip('a', '2026-11-01', [{ name: 'Gasoil', amount: 900 }, { name: 'Taxe', amount: 100 }]),
    trip('b', '2026-11-02', [{ name: 'gasoil', amount: 800 }])
  ];
  const r = Core.renameLines(trips, 'exp', 'gasoil', 'Gazoil');
  assert.equal(r.count, 2);
  assert.deepEqual(r.list.map(t => t.exp[0].name), ['Gazoil', 'Gazoil']);
  assert.equal(trips[0].exp[0].name, 'Gasoil');
  const fish = Core.renameLines([trip('c', '2026-11-03', [], [{ name: '', boxes: '1', price: '1' }])], 'fish', Core.nameKey(Core.NO_NAME), 'Sardine');
  assert.equal(fish.list[0].fish[0].name, 'Sardine');
});

test('a backup round-trips and rejects files that are not Barkou backups', () => {
  const trips = [trip('a', '2026-11-01', [{ name: 'Taxe', amount: 100 }])];
  const text = JSON.stringify(Core.backupData('Ibn Malek', trips, new Date(Date.UTC(2026, 11, 1))));
  const data = Core.parseBackup(text);
  assert.equal(data.boat, 'Ibn Malek');
  assert.equal(data.savedAt, '2026-12-01T00:00:00.000Z');
  assert.deepEqual(data.sorties, trips);
  assert.equal(Core.parseBackup('not json'), null);
  assert.equal(Core.parseBackup('{"app":"other","sorties":[]}'), null);
  assert.equal(Core.parseBackup('null'), null);
  assert.deepEqual(Core.parseBackup(JSON.stringify({ app: 'barkou', sorties: [null, { id: 'x' }, trips[0]] })).sorties, trips);
});

test('mergeBackup adds missing trips and keeps the ones already on the phone', () => {
  const phone = [trip('a', '2026-11-01', [{ name: 'Taxe', amount: 999 }])];
  const file = [trip('a', '2026-11-01', [{ name: 'Taxe', amount: 100 }]), trip('b', '2026-11-02', [])];
  const m = Core.mergeBackup(phone, file);
  assert.equal(m.added, 1);
  assert.deepEqual(m.list.map(t => [t.id, Core.expensesTotal(t.exp)]), [['a', 999], ['b', 0]]);
});

test('amara boxes are not paid: (300 - 60) x 200', () => {
  const line = { name: 'Sardine', boxes: '300', amara: '60', price: '200' };
  assert.equal(Core.paidBoxes(line), 240);
  assert.equal(Core.fishLineTotal(line), 48000);
  assert.equal(Core.fishLineWithoutAmara(line), 60000);
  assert.equal(Core.amaraTooBig(line), false);
});

test('a fish line without amara, as saved before 1.5.0, is paid in full', () => {
  const line = { name: 'Sardine', boxes: '120', price: '85' };
  assert.equal(Core.fishLineTotal(line), 10200);
  assert.equal(Core.fishLineWithoutAmara(line), 10200);
  assert.equal(Core.amaraBoxes([line]), 0);
});

test('amara bigger than the boxes is flagged and pays nothing', () => {
  const line = { boxes: '10', amara: '20', price: '5' };
  assert.equal(Core.amaraTooBig(line), true);
  assert.equal(Core.paidBoxes(line), 0);
  assert.equal(Core.amaraBoxes([line]), 10);
});

test('trip totals with and without amara', () => {
  const fish = [
    { name: 'Sardine', boxes: '300', amara: '60', price: '200' },
    { name: 'Maquereau', boxes: '15', amara: '', price: '140' }
  ];
  assert.equal(Core.fishTotal(fish), 48000 + 2100);
  assert.equal(Core.fishWithoutAmara(fish), 60000 + 2100);
  assert.equal(Core.amaraBoxes(fish), 60);
});

test('stats count only the paid boxes and amounts', () => {
  const trips = [trip('a', '2026-11-01', [], [{ name: 'Sardine', boxes: '300', amara: '60', price: '200' }])];
  const g = Core.groupLines(trips, 'fish')[0];
  assert.deepEqual([g.total, g.boxes, g.items[0].boxes], [48000, 240, 240]);
});
