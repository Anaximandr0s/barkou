// Copies the saved trips to a file outside the app (see BackupFile.java) so they survive uninstalling it.
// In a desktop browser, where there is no Android bridge, share downloads the file and restore opens a file picker.
(function () {
  var SORTIES = 'tim_sorties', BOAT = 'tim_boat', SAVED_AT = 'tim_backup_at';
  var bridge = window.BarkouAndroid, pending = null;

  function trips() { try { return JSON.parse(localStorage.getItem(SORTIES)) || []; } catch (e) { return []; } }
  function json() { return JSON.stringify(Core.backupData(localStorage.getItem(BOAT) || '', trips(), new Date())); }
  function onSaved() { localStorage.setItem(SAVED_AT, new Date().toISOString()); }

  function save() {
    if (bridge && bridge.save(json())) onSaved();
  }

  function share() {
    if (bridge) { bridge.share(json()); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json()], { type: 'application/json' }));
    a.download = 'barkou-sauvegarde.json';
    a.click();
  }

  // done receives { added, boat } or { error: true }; it is not called if the user cancels the picker.
  function restore(done) {
    pending = done;
    if (bridge) { bridge.restore(); return; }
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('change', function () {
      var reader = new FileReader();
      reader.onload = function () { onRestore(reader.result); };
      reader.readAsText(input.files[0]);
    });
    input.click();
  }

  function onRestore(text) {
    var done = pending;
    pending = null;
    if (text === null || !done) return;
    var data = Core.parseBackup(text);
    if (!data) { done({ error: true }); return; }
    var m = Core.mergeBackup(trips(), data.sorties);
    localStorage.setItem(SORTIES, JSON.stringify(m.list));
    if (data.boat && !localStorage.getItem(BOAT)) localStorage.setItem(BOAT, Core.cleanBoatName(data.boat));
    save();
    done({ added: m.added, boat: data.boat });
  }

  function message(r) {
    if (r.error) return 'Ce fichier n\'est pas une sauvegarde Barkou.';
    if (!r.added) return 'Aucune nouvelle sortie : elles sont déjà toutes sur le téléphone.';
    return r.added + (r.added > 1 ? ' sorties restaurées.' : ' sortie restaurée.');
  }

  function lastSaved() {
    var at = localStorage.getItem(SAVED_AT);
    if (!at) return '';
    var d = new Date(at), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return Core.formatDate(Core.isoDay(d)) + ' à ' + pad(d.getHours()) + 'h' + pad(d.getMinutes());
  }

  window.Backup = {
    inApp: !!bridge, save: save, share: share, restore: restore, message: message, lastSaved: lastSaved,
    onSaved: onSaved, onRestore: onRestore
  };

  // Trips saved before 1.4.0 have no copy until the next change; make it now.
  // A fresh install has no trips, so this never writes an empty file before a restore.
  if (bridge && !localStorage.getItem(SAVED_AT) && trips().length) save();
})();
