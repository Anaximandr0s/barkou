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

  // Amara boxes are used to fill up the other boxes, so they are not paid.
  function paidBoxes(f) { return Math.max(0, amount(f.boxes) - amount(f.amara)); }
  function fishLineTotal(f) { return paidBoxes(f) * amount(f.price); }
  function fishLineWithoutAmara(f) { return amount(f.boxes) * amount(f.price); }
  function amaraTooBig(f) { return amount(f.amara) > amount(f.boxes); }
  function fishTotal(fish) {
    return fish.reduce(function (t, f) { return t + fishLineTotal(f); }, 0);
  }
  function fishWithoutAmara(fish) {
    return fish.reduce(function (t, f) { return t + fishLineWithoutAmara(f); }, 0);
  }
  function amaraBoxes(fish) {
    return fish.reduce(function (t, f) { return t + amount(f.boxes) - paidBoxes(f); }, 0);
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

  function cleanName(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  // Names are typed by hand each trip, so "Taxe", " taxes" and "TAXE" must count as one expense.
  function nameKey(s) {
    var k = cleanName(s).toLowerCase();
    if (k.normalize) k = k.normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (k.length > 3) k = k.replace(/[sx]$/, '');
    return k;
  }

  function editDistance(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  var PERIOD_MONTHS = { m1: 1, m6: 6, y1: 12 };
  // First ISO day inside the period ending today, or '' for all time.
  function periodStart(period, today) {
    var months = PERIOD_MONTHS[period];
    if (!months) return '';
    return isoDay(new Date(today.getFullYear(), today.getMonth() - months, today.getDate()));
  }
  function inPeriod(sorties, period, today) {
    var start = periodStart(period, today);
    return sorties.filter(function (s) { return !start || s.date >= start; });
  }

  var NO_NAME = 'Sans nom';
  function lineLabel(line) { return cleanName(line.name) || NO_NAME; }
  // Groups the expense ('exp') or fish ('fish') lines of all trips by name key, biggest total first.
  // Each group is labelled with its most used spelling and lists the trips it appears in, newest first.
  function groupLines(sorties, kind) {
    var byKey = {}, groups = [];
    sorties.forEach(function (s) {
      (s[kind] || []).forEach(function (line) {
        var value = kind === 'exp' ? line.amount : fishLineTotal(line);
        if (!(value > 0)) return;
        var label = lineLabel(line), key = nameKey(label);
        var g = byKey[key];
        if (!g) { g = byKey[key] = { key: key, spellings: {}, total: 0, boxes: 0, items: [] }; groups.push(g); }
        g.spellings[label] = (g.spellings[label] || 0) + 1;
        g.total += value;
        g.boxes += kind === 'fish' ? paidBoxes(line) : 0;
        g.items.push({ id: s.id, date: s.date, title: s.title, value: value, boxes: paidBoxes(line) });
      });
    });
    groups.forEach(function (g) {
      g.label = Object.keys(g.spellings).sort(function (a, b) { return g.spellings[b] - g.spellings[a]; })[0];
      g.items.sort(newestFirst);
    });
    return groups.sort(function (a, b) { return b.total - a.total; });
  }

  // Names already used, most used first; a typo within 2 letters of a known name is offered as "maybe".
  function suggestNames(text, sorties, kind, max) {
    var used = groupLines(sorties, kind)
      .filter(function (g) { return g.label !== NO_NAME; })
      .sort(function (a, b) { return b.items.length - a.items.length; });
    var q = nameKey(text);
    if (!q) return { matches: used.slice(0, max), maybe: [] };
    var matches = used.filter(function (g) { return g.key.indexOf(q) !== -1; });
    var known = matches.some(function (g) { return g.key === q; });
    var maybe = known || q.length < 4 ? [] : used.filter(function (g) {
      return matches.indexOf(g) === -1 && editDistance(q, g.key) <= 2;
    });
    return { matches: matches.slice(0, max), maybe: maybe.slice(0, 3) };
  }

  // Renames every line whose key matches, in all trips; picking an existing name merges the two.
  function renameLines(sorties, kind, key, name) {
    var count = 0, list = JSON.parse(JSON.stringify(sorties));
    list.forEach(function (s) {
      (s[kind] || []).forEach(function (line) {
        if (nameKey(lineLabel(line)) === key) { line.name = name; count++; }
      });
    });
    return { list: list, count: count };
  }

  var BACKUP_VERSION = 1;
  function backupData(boat, sorties, now) {
    return { app: 'barkou', version: BACKUP_VERSION, savedAt: now.toISOString(), boat: boat, sorties: sorties };
  }
  // Returns the backup, or null when the text is not a Barkou backup.
  function parseBackup(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { return null; }
    if (!data || data.app !== 'barkou' || !Array.isArray(data.sorties)) return null;
    data.sorties = data.sorties.filter(function (s) { return s && s.id && s.date && Array.isArray(s.fish) && Array.isArray(s.exp); });
    return data;
  }
  // Adds the trips of a backup that are not on the phone yet; a trip already on the phone is kept as is.
  function mergeBackup(current, incoming) {
    var ids = {};
    current.forEach(function (s) { ids[s.id] = true; });
    var added = incoming.filter(function (s) { return !ids[s.id]; });
    return { list: current.concat(added), added: added.length };
  }

  var core = {
    parseNumber: parseNumber, amount: amount, round2: round2,
    formatMoney: formatMoney, formatInput: formatInput, formatPlain: formatPlain,
    formatPercent: formatPercent, formatDate: formatDate, isoDay: isoDay,
    unitValue: unitValue, totalFromUnit: totalFromUnit, shareFraction: shareFraction,
    fishTotal: fishTotal, expensesTotal: expensesTotal,
    paidBoxes: paidBoxes, fishLineTotal: fishLineTotal, fishLineWithoutAmara: fishLineWithoutAmara,
    amaraTooBig: amaraTooBig, fishWithoutAmara: fishWithoutAmara, amaraBoxes: amaraBoxes,
    splitEqual: splitEqual, splitAfterEdit: splitAfterEdit,
    newestFirst: newestFirst, cleanBoatName: cleanBoatName, BOAT_NAME_MAX: BOAT_NAME_MAX,
    cleanName: cleanName, nameKey: nameKey, editDistance: editDistance,
    periodStart: periodStart, inPeriod: inPeriod, groupLines: groupLines, NO_NAME: NO_NAME,
    suggestNames: suggestNames, renameLines: renameLines,
    backupData: backupData, parseBackup: parseBackup, mergeBackup: mergeBackup
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  else root.Core = core;
})(this);
