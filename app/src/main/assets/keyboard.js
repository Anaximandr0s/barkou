(function () {
  function showActiveField() {
    var el = document.activeElement;
    if (el && el.tagName === 'INPUT') el.scrollIntoView({ block: 'center' });
  }
  document.addEventListener('focusin', function (e) {
    if (e.target.tagName !== 'INPUT') return;
    document.body.classList.add('typing');
    // the keyboard is still opening at focus time; scroll again once the page has shrunk
    setTimeout(showActiveField, 300);
  });
  document.addEventListener('focusout', function () { document.body.classList.remove('typing'); });
  window.addEventListener('resize', showActiveField);
})();
