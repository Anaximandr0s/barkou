// Shows names already used in saved trips as buttons under a field, so the same expense is always spelled the same way.
(function () {
  var MAX = 6;

  function savedTrips() {
    try { return JSON.parse(localStorage.getItem('tim_sorties')) || []; } catch (e) { return []; }
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  // kind is 'exp' or 'fish'; onPick receives the chosen group from Core.groupLines.
  function attach(input, kind, onPick) {
    var box = document.createElement('div');
    box.className = 'chips';
    input.parentNode.insertBefore(box, input.nextSibling);

    function chip(g, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + cls;
      b.innerHTML = esc(g.label) + ' <small>×' + g.items.length + '</small>';
      // keeps the focus in the field so the keyboard stays open
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () {
        input.value = g.label;
        box.innerHTML = '';
        if (onPick) onPick(g);
      });
      return b;
    }
    function render() {
      var s = Core.suggestNames(input.value, savedTrips(), kind, MAX);
      box.innerHTML = '';
      s.matches.forEach(function (g) { box.appendChild(chip(g, '')); });
      if (!s.maybe.length) return;
      var hint = document.createElement('span');
      hint.className = 'chips-hint';
      hint.textContent = 'Vous vouliez dire ?';
      box.appendChild(hint);
      s.maybe.forEach(function (g) { box.appendChild(chip(g, ' maybe')); });
    }
    input.addEventListener('focus', render);
    input.addEventListener('input', render);
    // a tap on a chip blurs the field first; wait so the click still lands
    input.addEventListener('blur', function () { setTimeout(function () { box.innerHTML = ''; }, 150); });
  }

  window.Suggest = { attach: attach };
})();
