/*
 * Settings for the GitHub Pages version.
 * Paste your Google web app link (the one ending in /exec) between the quotes.
 */
var API_URL = 'https://script.google.com/macros/s/AKfycbywz5_F4y1uxpNRm9TY3uToIrHsTufSqIdLRS5gQL3ee0B564W1VCZMSzf3ctHMHN3k/exec';

/*
 * Stands in for google.script.run so the pages work outside Google.
 * Each call is sent to your Apps Script web app as a simple POST.
 */
(function () {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(API_URL)) {
    window.API_MISSING = true;
    return;
  }
  function makeRunner() {
    var ok = null, fail = null;
    var runner = new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (f) { ok = f; return runner; };
        if (name === 'withFailureHandler') return function (f) { fail = f; return runner; };
        return function () {
          var args = Array.prototype.slice.call(arguments);
          fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ fn: name, args: args }),
            redirect: 'follow'
          }).then(function (r) { return r.json(); }).then(function (j) {
            if (j && j.ok) { if (ok) ok(j.res); }
            else if (fail) fail(new Error((j && j.err) || 'Request failed.'));
          }).catch(function () {
            if (fail) fail(new Error('Could not reach the sign-in sheet. Check your connection and try again.'));
          });
        };
      }
    });
    return runner;
  }
  window.google = { script: {} };
  Object.defineProperty(window.google.script, 'run', { get: makeRunner });
})();
