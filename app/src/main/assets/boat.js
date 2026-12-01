(function () {
  var KEY = 'tim_boat';

  function read() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function write(name) {
    try { localStorage.setItem(KEY, name); } catch (e) {}
    Backup.save();
  }

  function show(name) {
    var els = document.querySelectorAll('[data-boat]');
    for (var i = 0; i < els.length; i++) els[i].textContent = name;
  }

  function ask(current) {
    var first = !current;
    var box = document.createElement('div');
    box.className = 'boat-ask';
    box.innerHTML =
      '<form novalidate>' +
        '<svg width="76" height="42" viewBox="0 0 72 40" aria-hidden="true"><path d="M4 20 C14 6 34 4 52 12 L66 4 L62 20 L66 36 L52 28 C34 36 14 34 4 20 Z" fill="#C9D6DF"/><circle cx="13" cy="19" r="2.6" fill="#0B2A3F"/></svg>' +
        '<h1>' + (first ? 'Bienvenue sur Barkou' : 'Nom de la barque') + '</h1>' +
        '<p class="intro">Entrez le nom de votre barque. Il s\'affichera en haut de chaque page.</p>' +
        '<label>Nom de la barque<input name="boat" autocomplete="off" placeholder="ex. Ibn Malek"></label>' +
        '<button type="submit" class="go">' + (first ? 'Commencer' : 'Enregistrer') + '</button>' +
        (first ? '<button type="button" class="cancel restore">Vous aviez déjà Barkou ? Restaurer mes données</button>'
               : '<button type="button" class="cancel">Annuler</button>') +
      '</form>';
    var form = box.querySelector('form'), input = form.boat, go = box.querySelector('.go');
    input.maxLength = Core.BOAT_NAME_MAX;
    input.value = current;
    function refresh() { go.disabled = !Core.cleanBoatName(input.value); }
    input.addEventListener('input', refresh);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = Core.cleanBoatName(input.value);
      if (!name) return;
      write(name);
      show(name);
      box.remove();
      window.scrollTo(0, 0);
    });
    if (!first) box.querySelector('.cancel').addEventListener('click', function () { box.remove(); window.scrollTo(0, 0); });
    if (first) box.querySelector('.restore').addEventListener('click', function () {
      Backup.restore(function (r) {
        // a backup that carries the boat name finishes the welcome screen; reload so the page shows the trips
        if (!r.error && read()) { location.reload(); return; }
        box.querySelector('.intro').textContent = Backup.message(r) + (r.error ? '' : ' Entrez le nom de votre barque.');
      });
    });
    refresh();
    document.body.appendChild(box);
    // on first launch the splash is still on top; opening the keyboard behind it would hide the animation
    if (!first) input.focus();
  }

  var name = read();
  if (name) show(name); else ask('');

  var titles = document.querySelectorAll('[data-boat]');
  for (var i = 0; i < titles.length; i++) {
    titles[i].addEventListener('click', function () { ask(read()); });
  }
})();
