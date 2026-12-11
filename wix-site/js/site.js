// Akouete & Partners — public site behaviour (progressive enhancement; no dependencies)
(function () {
  'use strict';
  // Don't let other sites show these pages inside a frame (clickjacking). Static hosting
  // can't send the frame-ancestors header, so the page breaks out of the frame itself.
  if (window.top !== window.self) {
    try { window.top.location.replace(window.self.location.href); } catch (e) { document.documentElement.style.display = 'none'; }
  }

  // Header: transparent over the dark hero, solid once the page scrolls
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Currency switch on pricing: show one currency at a time, remember the visitor's choice
  var switches = document.querySelectorAll('.cur-switch');
  if (switches.length) {
    var showCurrency = function (code) {
      var has = document.querySelector('.cur-switch button[data-cur="' + code + '"]');
      if (!has) return;
      document.querySelectorAll('.cur-switch button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cur') === code)); });
      document.querySelectorAll('.price').forEach(function (p) {
        var spans = p.querySelectorAll('.amt');
        if (!spans.length) return;
        var match = p.querySelector('.amt[data-cur="' + code + '"]');
        spans.forEach(function (sp) { sp.hidden = match ? sp !== match : sp !== spans[0]; });
      });
    };
    var saved = null;
    try { saved = localStorage.getItem('akouete-currency'); } catch (e) { /* storage unavailable */ }
    if (saved) showCurrency(saved);
    switches.forEach(function (sw) {
      sw.addEventListener('click', function (ev) {
        var b = ev.target.closest('button[data-cur]');
        if (!b) return;
        var code = b.getAttribute('data-cur');
        showCurrency(code);
        try { localStorage.setItem('akouete-currency', code); } catch (e) { /* ignore */ }
      });
    });
  }

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
  }

  // Booking form: sensible date bounds, weekdays only, combine local date+time into UTC ISO.
  var booking = document.querySelector('form[data-kind="booking"]');
  if (booking) {
    var dateInput = booking.querySelector('[name="date"]');
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var min = new Date(); min.setDate(min.getDate() + 1);
    var max = new Date(); max.setDate(max.getDate() + 90);
    dateInput.min = iso(min);
    dateInput.max = iso(max);
  }

  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach(function (el) { el.remove(); });
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
  }

  function showFieldError(form, name, message) {
    var input = form.querySelector('[name="' + name + '"]');
    if (name === 'scheduled_at') input = form.querySelector('[name="date"]');
    if (!input || input.type === 'hidden') return false;
    var id = (input.id || name) + '-error';
    var p = document.createElement('p');
    p.className = 'field-error';
    p.id = id;
    p.textContent = message;
    input.setAttribute('aria-invalid', 'true');
    // The compact newsletter form shows one message in its status line instead.
    if (form.classList.contains('subscribe-form')) return true;
    input.setAttribute('aria-describedby', id);
    var host = input.closest('.field') || input.parentNode;
    host.appendChild(p);
    return true;
  }

  function collect(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
    form.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { data[cb.name] = cb.checked; });
    return data;
  }

  /* "Label: value" lines for a pre-filled email: labels as the visitor saw them,
     dropdowns by their visible text, honeypot and unticked boxes left out. */
  function readable(form) {
    var lines = [];
    var seen = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.name === 'website' || el.type === 'submit' || seen[el.name]) return;
      var value;
      if (el.type === 'radio') {
        var picked = form.querySelector('input[name="' + el.name + '"]:checked');
        if (!picked) return;
        seen[el.name] = true;
        value = picked.parentNode.textContent.trim();
        var legend = el.closest('fieldset') && el.closest('fieldset').querySelector('legend');
        lines.push((legend ? legend.textContent : el.name).replace(/\s*\*$/, '') + ': ' + value);
        return;
      }
      if (el.type === 'checkbox') { if (!el.checked) return; value = 'yes'; }
      else if (el.tagName === 'SELECT') value = el.selectedIndex >= 0 ? el.options[el.selectedIndex].text : '';
      else value = String(el.value).trim();
      if (!value) return;
      var label = el.id && form.querySelector('label[for="' + el.id + '"]');
      var name = label ? label.textContent : (el.placeholder || el.name.replace(/_/g, ' '));
      if (el.type === 'checkbox') name = 'Agreed to the privacy notice';
      lines.push(name.replace(/\s*\*$/, '').trim() + ': ' + value);
    });
    return lines;
  }

  function clientValidate(form, data) {
    var errors = {};
    form.querySelectorAll('[required]').forEach(function (el) {
      if (el.type === 'checkbox' ? !el.checked : !String(el.value).trim()) {
        errors[el.name] = el.type === 'checkbox' ? 'Please confirm to continue' : 'This field is required';
      }
    });
    form.querySelectorAll('input[type="email"]').forEach(function (el) {
      if (el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value)) errors[el.name] = 'Please enter a valid email address';
    });
    if (form.dataset.kind === 'booking' && data.date && data.time) {
      var when = new Date(data.date + 'T' + data.time + ':00');
      if (isNaN(when)) errors.date = 'Please choose a valid date';
      else if (when.getDay() === 0 || when.getDay() === 6) errors.date = 'Calls are held Monday to Friday';
      else if (when.getTime() < Date.now() + 3600e3) errors.date = 'Please choose a time at least one hour from now';
      else data.scheduled_at = when.toISOString();
    }
    return errors;
  }

  document.querySelectorAll('form[data-endpoint]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var status = form.querySelector('.form-status');
      var button = form.querySelector('button[type="submit"]');
      clearErrors(form);
      status.className = 'form-status';
      status.textContent = '';

      var data = collect(form);
      var errors = clientValidate(form, data);
      var names = Object.keys(errors);
      if (names.length) {
        names.forEach(function (n) { showFieldError(form, n, errors[n]); });
        status.className = 'form-status err';
        status.textContent = 'Please check the highlighted fields.';
        var first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }
      delete data.date; delete data.time;

      button.disabled = true;
      var original = button.textContent;
      button.textContent = 'Sending…';

      // Static hosting (e.g. Wix): <meta name="ap-api" content="mailto:..."> sends the form
      // as a pre-filled email; content="https://app.example.com" posts to that back office.
      var apiMeta = document.querySelector('meta[name="ap-api"]');
      var api = apiMeta ? apiMeta.getAttribute('content') || '' : '';
      if (api.indexOf('mailto:') === 0) {
        var isSub = form.classList.contains('subscribe-form');
        var subject = isSub ? 'Newsletter subscription' : (form.dataset.kind === 'booking' ? 'Discovery call request' : 'Website enquiry');
        var lines = readable(form);
        window.location.href = api + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        status.className = 'form-status ok';
        status.textContent = 'Your email app has opened with your message. Press Send to reach us.';
        button.disabled = false;
        button.textContent = original;
        return;
      }

      fetch(api + form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (body) { return { res: res, body: body }; }); })
        .then(function (r) {
          if (!r.res.ok) {
            var fields = r.body.fields || {};
            Object.keys(fields).forEach(function (n) { showFieldError(form, n, fields[n]); });
            throw new Error(r.body.error || 'Something went wrong. Please try again.');
          }
          if (form.classList.contains('subscribe-form')) {
            form.reset();
            status.className = 'form-status ok';
            status.textContent = 'Thank you — you are subscribed.';
            return;
          }
          var isBooking = form.dataset.kind === 'booking';
          var done = document.createElement('div');
          done.className = 'card form-success';
          done.setAttribute('tabindex', '-1');
          var h = document.createElement('h2');
          h.textContent = isBooking ? 'Request received' : 'Thank you';
          var p = document.createElement('p');
          p.textContent = isBooking
            ? 'We will confirm the time by email within one working day.'
            : 'Your message has been received. We will reply within two working days.';
          done.appendChild(h); done.appendChild(p);
          form.replaceWith(done);
          done.focus();
        })
        .catch(function (err) {
          status.className = 'form-status err';
          status.textContent = err.message;
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = original;
        });
    });
  });
})();
