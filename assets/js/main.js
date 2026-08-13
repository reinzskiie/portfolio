/* ═══════════════════════════════════════════════════════════
   Reynald Rubias — portfolio
   No dependencies. Everything degrades gracefully without JS.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Mobile nav ─────────────────────────────────────── */
  var burger = document.getElementById('burger');
  var nav    = document.getElementById('nav');

  if (burger && nav) {
    var setNav = function (open) {
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    burger.addEventListener('click', function () {
      setNav(burger.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setNav(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setNav(false);
        burger.focus();
      }
    });

    // Tapping anywhere outside the open sheet closes it. Without this the
    // only ways out were a nav link, the burger again, or Escape — and on
    // a phone the instinct is to tap the page.
    document.addEventListener('pointerdown', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || burger.contains(e.target)) return;
      setNav(false);
    });
  }

  /* ── Header border once scrolled ────────────────────── */
  var head = document.getElementById('siteHead');
  if (head) {
    var onScroll = function () {
      head.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── Scrollspy ──────────────────────────────────────── */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', on);
          // The amber underline is invisible to a screen reader; this is
          // the same information, exposed.
          if (on) a.setAttribute('aria-current', 'true');
          else    a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ── Reveal on scroll ───────────────────────────────── */
  var revealables = document.querySelectorAll(
    '.card, .step, .shot, .matrix__row, .qa, .quote, .flow__node, ' +
    '.hero__copy > *, .stage, .sec > *, .about__media, .about__copy > *, .cta__panel'
  );

  if ('IntersectionObserver' in window && !reduced) {
    var fold = window.innerHeight;

    var seen = new IntersectionObserver(function (entries, obs) {
      // Stagger the elements that cross into view together, in document
      // order, so a row ripples left-to-right. The delay is decided HERE,
      // at reveal time — not from a page-wide index at setup, which baked
      // in offsets like 120/180/0ms for three cards in one row and fired
      // the third before the first. Sorted by DOM position because the
      // observer does not guarantee entry order within a batch.
      var group = entries.filter(function (e) { return e.isIntersecting; });
      group.sort(function (a, b) {
        return (a.target.compareDocumentPosition(b.target)
          & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });
      group.forEach(function (entry, i) {
        // Cap the cascade so a fast scroll that brings a dozen in at once
        // doesn't hold the last one back by most of a second.
        entry.target.style.transitionDelay = Math.min(i, 5) * 55 + 'ms';
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    Array.prototype.forEach.call(revealables, function (el) {
      // Anything already above the fold stays put — no flash on load.
      if (el.getBoundingClientRect().top < fold) return;
      el.setAttribute('data-reveal', '');
      seen.observe(el);
    });
  }

  /* ── Work filter + show all ─────────────────────────── */
  var grid    = document.getElementById('workGrid');
  var chips   = document.querySelectorAll('.chip');
  var moreBtn = document.getElementById('moreBtn');

  if (grid && chips.length) {
    var shots     = Array.prototype.slice.call(grid.querySelectorAll('.shot'));
    var liveCount = document.getElementById('workCount');
    var expanded  = false;
    var filter    = 'all';

    var apply = function (announce) {
      shots.forEach(function (shot) {
        var matches = filter === 'all' || shot.getAttribute('data-cat') === filter;
        // While filtering, ignore the collapsed state — show every match.
        var extra   = shot.classList.contains('is-more');
        var visible = matches && (expanded || filter !== 'all' || !extra);
        shot.hidden = !visible;
      });

      if (moreBtn) {
        // "Show all" only makes sense on the unfiltered view.
        moreBtn.parentElement.hidden = filter !== 'all';
      }

      // Pressing a chip repaints the grid with no audible feedback. This
      // says how many tiles survived the filter — but only when the change
      // came from a click. On the initial call it would announce a count
      // over the top of the page-load reading, so the first pass stays
      // silent and just sets the visible state.
      if (liveCount && announce) {
        var n = shots.filter(function (s) { return !s.hidden; }).length;
        liveCount.textContent = n + (n === 1 ? ' project shown' : ' projects shown');
      }
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        filter = chip.getAttribute('data-filter');
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', String(on));
        });
        apply(true);
      });
    });

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        expanded = !expanded;
        moreBtn.setAttribute('aria-expanded', String(expanded));
        moreBtn.textContent = expanded ? 'Show fewer projects' : 'Show all projects';
        apply(true);
      });
    }

    apply(false);
  }

  /* ── Message counter ────────────────────────────────── */
  var msg   = document.getElementById('msg');
  var count = document.getElementById('count');
  if (msg && count) {
    msg.addEventListener('input', function () {
      count.textContent = String(msg.value.length);
    });
  }

  /* ── Form validation ────────────────────────────────── */
  var form   = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');   // visible line, collapses when empty
  var live   = document.getElementById('formLive');      // stable SR-only live region

  if (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll('[required]'));

    /* The markup deliberately ships WITHOUT novalidate, so a visitor with
       JS off still gets the browser's own checks before the form posts.
       It goes on here, at runtime, because from this point the messages
       below are better placed than a native bubble — they stay on screen,
       sit next to the field they describe, and are read out by a screen
       reader through aria-describedby. */
    form.setAttribute('novalidate', '');

    // One error line per required field, built once and reused.
    var errs = {};
    fields.forEach(function (field) {
      var note = document.createElement('p');
      note.className = 'field__err';
      note.id = field.id + '-err';
      note.hidden = true;
      field.parentNode.insertBefore(note, field.nextSibling);
      field.setAttribute('aria-describedby', note.id);
      errs[field.id] = note;
    });

    // Has the visitor tried to send yet? Before they have, an empty field
    // they merely tabbed past is not a mistake — it's a field they haven't
    // reached. Warn late, forgive early.
    var tried = false;

    var say = function (text, bad) {
      // Visible line for sighted users; it stays out of the a11y tree.
      if (status) {
        status.textContent = text;
        status.classList.toggle('is-bad', !!bad);
      }
      // The announcement. Separate node so the region is always present and
      // only its text changes — the reliable path for polite live regions.
      if (live) live.textContent = text;
    };

    var check = function (field) {
      var ok   = field.checkValidity();
      var note = errs[field.id];
      field.setAttribute('aria-invalid', String(!ok));
      if (note) {
        // validationMessage is the browser's own wording, already
        // localised — better than anything hardcoded here.
        note.textContent = ok ? '' : field.validationMessage;
        note.hidden = ok;
      }
      return ok;
    };

    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        // Only judge a field they actually typed in, until they hit send.
        if (tried || field.value !== '') check(field);
      });
      field.addEventListener('input', function () {
        // Once it IS marked wrong, clear the mark the moment it's right.
        if (field.getAttribute('aria-invalid') === 'true') check(field);
      });
      field.addEventListener('change', function () {
        if (tried || field.value !== '') check(field);
      });
    });

    form.addEventListener('submit', function (e) {
      var firstBad = null;
      tried = true;

      fields.forEach(function (field) {
        if (!check(field) && !firstBad) firstBad = field;
      });

      if (firstBad) {
        e.preventDefault();
        say('Please complete the highlighted fields.', true);
        firstBad.focus();
        return;
      }

      /* ── Fallback for visitors without a configured mail client ──
         Intercepts when the endpoint looks unconfigured. Once a real
         FormSubmit endpoint is in the action this branch stops matching. */
      if (/YOUR_FORM_ID|example\.com/.test(form.getAttribute('action') || '')) {
        e.preventDefault();

        var val = function (name) {
          var el = form.elements[name];
          return el && el.value ? el.value.trim() : '';
        };

        var body = [
          'Name:  ' + val('Name'),
          'Email: ' + val('Email'),
          'Phone: ' + (val('Phone') || '—'),
          'Needs: ' + val('Needs'),
          '',
          val('Message')
        ].join('\r\n');

        window.location.href = 'mailto:reynald.rubias@gmail.com'
          + '?subject=' + encodeURIComponent('Project enquiry — ' + val('Name'))
          + '&body='    + encodeURIComponent(body);

        say('Opening your email app…');
        return;
      }

      /* ── Post in the background, so the visitor stays on the page ──
         FormSubmit's /ajax/ endpoint sends CORS headers and answers with
         JSON. The bare endpoint answers with a redirect, which fetch
         can't read cross-origin — hence the path rewrite.

         Anything that goes wrong here falls through to a native submit
         rather than swallowing the enquiry: offline, endpoint moved,
         CORS policy changed, JSON malformed. That path leaves the page
         and lands on the _next URL, which is why thanks.html exists. */
      if (!window.fetch) return;   // no fetch: let the browser post it

      e.preventDefault();

      var btn    = form.querySelector('button[type="submit"]');
      var action = form.getAttribute('action') || '';
      var relax  = function () { if (btn) btn.disabled = false; };

      if (btn) btn.disabled = true;
      say('Sending…');

      fetch(action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      })
        .then(function (r) {
          if (!r.ok) throw new Error(String(r.status));
          return r.json();
        })
        .then(function () {
          form.reset();
          if (count) count.textContent = '0';
          relax();
          fields.forEach(function (f) {
            f.removeAttribute('aria-invalid');
            if (errs[f.id]) { errs[f.id].textContent = ''; errs[f.id].hidden = true; }
          });
          tried = false;
          say('Thanks — your enquiry is on its way. I usually reply within one business day.');
        })
        .catch(function () {
          // Never lose the enquiry — submit it the ordinary way.
          relax();
          form.submit();
        });
    });
  }

  /* ── Footer year ────────────────────────────────────── */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ── Print: expand every FAQ, then put it back ──────────
     CSS alone can't force a closed <details> open, so a printed
     copy would lose all the answers. */
  var faqs = Array.prototype.slice.call(document.querySelectorAll('.qa'));
  if (faqs.length) {
    var wasOpen = [];

    window.addEventListener('beforeprint', function () {
      wasOpen = faqs.map(function (d) { return d.open; });
      faqs.forEach(function (d) { d.open = true; });
    });

    window.addEventListener('afterprint', function () {
      faqs.forEach(function (d, i) { d.open = wasOpen[i]; });
    });
  }
})();
