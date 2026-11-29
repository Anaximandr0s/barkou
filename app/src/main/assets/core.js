// ES5 on purpose: Android 5 WebViews do not run newer syntax.
(function (root) {
  function parseNumber(s) {
    var n = parseFloat(String(s || '').replace(/\s/g, '').replace(',', '.'));
    return isFinite(n) ? n : NaN;
  }
  function amount(s) { return parseNumber(s) || 0; }
  function round2(n) { return Math.round(n * 100) / 100; }

  function formatMoney(n) {
    var s = round2(n).toFixed(2).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
    return s.join(',');
  }
  function formatInput(n) { return round2(n).toFixed(2).replace('.', ','); }
  function formatPlain(n) { return String(n).replace('.', ','); }
  function formatPercent(fraction) {
    var pct = fraction * 100;
    return (pct < 10 ? pct.toFixed(1) : pct.toFixed(0)).replace('.', ',');
  }
  function formatDate(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function isoDay(date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function unitValue(total, parts) { return total > 0 && parts > 0 ? total / parts : 0; }
  function totalFromUnit(unit, parts) { return round2(unit * parts); }
  function shareFraction(multiplier, parts) { return parts > 0 ? Math.min(multiplier / parts, 1) : 0; }

  function fishTotal(fish) {
    return fish.reduce(function (t, f) { return t + amount(f.boxes) * amount(f.price); }, 0);
  }
  function expensesTotal(exp) { return exp.reduce(function (t, e) { return t + e.amount; }, 0); }

  var GAZOIL = 2;
  function splitEqual(net) { return [net / 3, net / 3, net / 3]; }
  // Patron and Bahria always get the same amount; Gazoil takes what is left.
  function splitAfterEdit(net, i, value) {
    if (i === GAZOIL) return [(net - value) / 2, (net - value) / 2, value];
    return [value, value, net - 2 * value];
  }

  function newestFirst(a, b) {
    if (a.date === b.date) return a.id < b.id ? 1 : -1;
    return a.date < b.date ? 1 : -1;
  }

  var BOAT_NAME_MAX = 30;
  function cleanBoatName(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, BOAT_NAME_MAX); }

  var core = {
    parseNumber: parseNumber, amount: amount, round2: round2,
    formatMoney: formatMoney, formatInput: formatInput, formatPlain: formatPlain,
    formatPercent: formatPercent, formatDate: formatDate, isoDay: isoDay,
    unitValue: unitValue, totalFromUnit: totalFromUnit, shareFraction: shareFraction,
    fishTotal: fishTotal, expensesTotal: expensesTotal,
    splitEqual: splitEqual, splitAfterEdit: splitAfterEdit,
    newestFirst: newestFirst, cleanBoatName: cleanBoatName, BOAT_NAME_MAX: BOAT_NAME_MAX
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  else root.Core = core;
})(this);
