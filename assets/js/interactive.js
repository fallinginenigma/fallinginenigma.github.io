/* Move 37 interactive article helpers.
 *
 *   Move37.scrolly('#my-scrolly', function (index, step, direction) { ... })
 *     Wires Scrollama to a block with .ix-scrolly__steps > .ix-step children.
 *     Calls your function each time a step becomes active.
 *
 *   Move37.color('--ix-accent')
 *     Reads a theme colour, so D3 charts can match light and dark mode.
 *
 *   Move37.onThemeChange(fn)
 *     Calls fn when the reader switches light or dark mode, so a chart can redraw.
 */
(function () {
  var Move37 = window.Move37 || {};

  Move37.color = function (name, el) {
    var target = el || document.querySelector('.ix-article') || document.documentElement;
    return getComputedStyle(target).getPropertyValue(name).trim();
  };

  Move37.scrolly = function (selector, onStep, options) {
    var root = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!root) { return null; }
    var steps = root.querySelectorAll('.ix-step');

    function activate(index, direction) {
      steps.forEach(function (s, i) { s.classList.toggle('is-active', i === index); });
      if (onStep) { onStep(index, steps[index], direction); }
    }

    if (!window.scrollama) {
      // Library failed to load: show every step and the first state, so the text still reads.
      steps.forEach(function (s) { s.classList.add('is-active'); });
      if (onStep) { onStep(0, steps[0], 'down'); }
      return null;
    }

    var scroller = window.scrollama();
    scroller
      .setup(Object.assign({ step: steps, offset: 0.6 }, options || {}))
      .onStepEnter(function (r) { activate(r.index, r.direction); });
    window.addEventListener('resize', function () { scroller.resize(); });
    activate(0, 'down');
    return scroller;
  };

  Move37.onThemeChange = function (fn) {
    new MutationObserver(fn).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
  };

  window.Move37 = Move37;
})();
