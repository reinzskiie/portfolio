/* ═══════════════════════════════════════════════════════════
   Reynald Rubias — portfolio (Agency Monograph Edition)
   Pure vanilla JS. Zero dependencies. Graceful without JS.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Theme toggle + persistence + OS preference ─────────── */
  var root       = document.documentElement;
  var themeBtn   = document.getElementById('themeToggle');
  var metaColor  = document.querySelector('meta[name="theme-color"]');
  var themeKey   = 'rr-theme';
  var themeTimer = null;

  var getSavedTheme = function () {
    try {
      var val = localStorage.getItem(themeKey);
      return (val === 'light' || val === 'dark') ? val : null;
    } catch (e) {
      return null;
    }
  };

  var saveTheme = function (theme) {
    try { localStorage.setItem(themeKey, theme); } catch (e) {}
  };

  var applyTheme = function (theme, animate) {
    var next = theme === 'light' ? 'light' : 'dark';
    if (animate && !reduced) {
      root.classList.add('theme-anim');
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(function () {
        root.classList.remove('theme-anim');
      }, 280);
    }
    root.setAttribute('data-theme', next);
    if (metaColor) metaColor.setAttribute('content', next === 'light' ? '#F6F3EC' : '#0B0B0D');
    if (themeBtn) {
      var isLight = next === 'light';
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      themeBtn.setAttribute('title', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
  };

  var initialTheme = root.getAttribute('data-theme')
    || getSavedTheme()
    || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(initialTheme, false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'light' ? 'dark' : 'light';
      saveTheme(next);
      applyTheme(next, true);
    });
  }

  // Follow live OS preference changes only if the visitor hasn't chosen manually
  if (window.matchMedia) {
    var osQuery = window.matchMedia('(prefers-color-scheme: light)');
    var onOsChange = function (e) {
      if (getSavedTheme()) return;
      applyTheme(e.matches ? 'light' : 'dark', true);
    };
    if (osQuery.addEventListener) osQuery.addEventListener('change', onOsChange);
    else if (osQuery.addListener) osQuery.addListener(onOsChange);
  }

  /* ── Gallery-grade fallback (fires ONLY if local asset missing) */
  var clearFallback = function (container) {
    if (!container) return;
    container.classList.remove('is-missing');
    Array.prototype.slice.call(
      container.querySelectorAll('.img-plate__meta, .img-plate__title, .img-plate__note')
    ).forEach(function (n) { n.remove(); });
  };

  var showFallback = function (container, title, meta, src) {
    if (!container) return;
    clearFallback(container);
    container.classList.add('is-missing');

    var top = document.createElement('span');
    top.className = 'img-plate__meta';
    top.textContent = meta || 'Portfolio plate';

    var mid = document.createElement('span');
    mid.className = 'img-plate__title';
    mid.textContent = title || 'Project Preview';

    var bot = document.createElement('span');
    bot.className = 'img-plate__note';
    bot.textContent = src || 'Awaiting asset';

    container.appendChild(top);
    container.appendChild(mid);
    container.appendChild(bot);
  };

  var bindFallback = function (img, getMeta) {
    var box = img.parentElement;
    if (!box) return;
    var trigger = function () {
      var info = getMeta ? getMeta() : {
        title: box.getAttribute('data-fallback-title') || img.alt || 'Project',
        meta:  box.getAttribute('data-fallback-meta') || 'assets/img'
      };
      showFallback(box, info.title, info.meta, img.getAttribute('src') || '');
    };
    img.addEventListener('error', trigger);
    img.addEventListener('load', function () { clearFallback(box); });
    if (img.complete && img.naturalWidth === 0) trigger();
  };

  Array.prototype.forEach.call(
    document.querySelectorAll('.hero__frame img, .case__media img, .about__frame img'),
    function (img) { bindFallback(img); }
  );

  /* ── Mobile navigation ──────────────────────────────────── */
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

    document.addEventListener('pointerdown', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || burger.contains(e.target)) return;
      setNav(false);
    });
  }

  /* ── Header state + scroll progress hairline ────────────── */
  var head     = document.getElementById('siteHead');
  var progress = document.getElementById('scrollProgress');

  if (head || progress) {
    var onScroll = function () {
      var y = window.scrollY;
      if (head) head.classList.toggle('is-stuck', y > 8);
      if (progress) {
        var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var ratio = Math.min(1, Math.max(0, y / max));
        progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ── Scrollspy ──────────────────────────────────────────── */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var spyTargets = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && spyTargets.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true');
          else    a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -52% 0px' });

    spyTargets.forEach(function (s) { spy.observe(s); });
  }

  /* ── Reveal on scroll ───────────────────────────────────── */
  var revealables = document.querySelectorAll(
    '.case, .svc-row, .tl-step, .caps__col, .about-grid > *, .facts > div, .qa, .invite__h'
  );

  if ('IntersectionObserver' in window && !reduced) {
    var fold = window.innerHeight;
    var seen = new IntersectionObserver(function (entries, obs) {
      var group = entries.filter(function (e) { return e.isIntersecting; });
      group.sort(function (a, b) {
        return (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });
      group.forEach(function (entry, i) {
        entry.target.style.transitionDelay = Math.min(i, 4) * 45 + 'ms';
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

    Array.prototype.forEach.call(revealables, function (el) {
      if (el.getBoundingClientRect().top < fold) return;
      el.setAttribute('data-reveal', '');
      seen.observe(el);
    });
  }

  /* ── Build Project Dataset from Archive List ────────────── */
  var archiveRows = Array.prototype.slice.call(document.querySelectorAll('#archiveList .arch-row'));
  var projects = archiveRows.map(function (row) {
    var rawTags = row.getAttribute('data-tags') || '';
    return {
      row: row,
      id: row.getAttribute('data-id') || '',
      cat: row.getAttribute('data-cat') || '',
      catLabel: row.getAttribute('data-cat-label') || '',
      title: row.getAttribute('data-title') || '',
      desc: row.getAttribute('data-desc') || '',
      src: row.getAttribute('data-src') || '',
      previewSrc: row.getAttribute('data-preview-src') || row.getAttribute('data-src') || '',
      alt: row.getAttribute('data-alt') || '',
      url: row.getAttribute('data-url') || '',
      tags: rawTags ? rawTags.split('|').map(function (t) { return t.trim(); }).filter(Boolean) : [],
      fullpage: row.getAttribute('data-fullpage') === 'true'
    };
  });

  var renderTagList = function (el, tags) {
    if (!el) return;
    el.innerHTML = '';
    if (!tags || !tags.length) {
      el.hidden = true;
      return;
    }
    tags.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      el.appendChild(li);
    });
    el.hidden = false;
  };

  /* ── Archive: Filter + Live Counter + Sticky Preview + View */
  var filterBtns    = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var viewBtns      = Array.prototype.slice.call(document.querySelectorAll('.view-btn'));
  var indexView     = document.getElementById('archiveIndexView');
  var platesView    = document.getElementById('archivePlatesView');
  var archiveStatus = document.getElementById('archiveStatus');
  var countVis      = document.getElementById('archiveCountVis');

  var previewBox      = document.getElementById('archivePreview');
  var previewMedia    = document.getElementById('previewMedia');
  var previewImg      = document.getElementById('previewImg');
  var previewBarId    = document.getElementById('previewBarId');
  var previewBarCat   = document.getElementById('previewBarCat');
  var previewNum      = document.getElementById('previewNum');
  var previewCat      = document.getElementById('previewCat');
  var previewTitle    = document.getElementById('previewTitle');
  var previewDesc     = document.getElementById('previewDesc');
  var previewTags     = document.getElementById('previewTags');
  var previewOpen     = document.getElementById('previewOpenBtn');
  var previewLiveLink = document.getElementById('previewLiveLink');

  var activeFilter = 'all';
  var activeView   = 'index';
  var activeProj   = projects[0] || null;
  var swapTimer    = null;

  var getFilteredProjects = function () {
    return activeFilter === 'all'
      ? projects
      : projects.filter(function (p) { return p.cat === activeFilter; });
  };

  var setPreview = function (proj) {
    if (!proj || proj === activeProj) return;
    activeProj = proj;
    projects.forEach(function (p) {
      p.row.classList.toggle('is-active', p === proj);
    });

    if (previewBox && !reduced) {
      previewBox.classList.add('is-swapping');
      window.clearTimeout(swapTimer);
      swapTimer = window.setTimeout(function () {
        previewBox.classList.remove('is-swapping');
      }, 150);
    }

    if (previewBarId) previewBarId.textContent = 'Plate ' + proj.id;
    if (previewBarCat) previewBarCat.textContent = proj.catLabel;
    if (previewNum) previewNum.textContent = proj.id;
    if (previewCat) previewCat.textContent = proj.catLabel;
    if (previewTitle) previewTitle.textContent = proj.title;
    if (previewDesc) previewDesc.textContent = proj.desc;
    renderTagList(previewTags, proj.tags);
    if (previewLiveLink) {
      if (proj.url) {
        previewLiveLink.href = proj.url;
        previewLiveLink.hidden = false;
      } else {
        previewLiveLink.hidden = true;
      }
    }

    if (previewImg && previewMedia) {
      var targetPreview = proj.previewSrc || proj.src;
      var prevSrc = previewImg.getAttribute('src');
      if (prevSrc !== targetPreview) {
        clearFallback(previewMedia);
        previewImg.src = targetPreview;
      } else if (previewImg.complete && previewImg.naturalWidth === 0) {
        showFallback(previewMedia, proj.title, proj.id + ' · ' + proj.catLabel, targetPreview);
      } else if (previewImg.complete && previewImg.naturalWidth > 0) {
        clearFallback(previewMedia);
      }
      previewImg.alt = proj.alt;
    }
  };

  if (previewImg) {
    bindFallback(previewImg, function () {
      return activeProj
        ? { title: activeProj.title, meta: activeProj.id + ' · ' + activeProj.catLabel }
        : { title: 'Project Preview', meta: 'assets/img' };
    });
  }

  var renderPlates = function (list) {
    if (!platesView) return;
    platesView.innerHTML = '';
    list.forEach(function (proj) {
      var art = document.createElement('article');
      art.className = 'plate-card';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plate-card__btn';
      btn.addEventListener('click', function () {
        openLightboxById(proj.id, btn);
      });

      var matte = document.createElement('div');
      matte.className = 'plate-card__matte';

      var media = document.createElement('div');
      media.className = 'plate-card__media';
      media.setAttribute('data-fallback-title', proj.title);
      media.setAttribute('data-fallback-meta', proj.id + ' · ' + proj.catLabel);

      var img = document.createElement('img');
      img.src = proj.previewSrc || proj.src;
      img.alt = proj.alt;
      img.width = 1200;
      img.height = 900;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);
      bindFallback(img);

      var bar = document.createElement('div');
      bar.className = 'matte__bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = '<span>Plate ' + proj.id + '</span><span>' + proj.catLabel + '</span>';

      matte.appendChild(media);
      matte.appendChild(bar);

      var meta = document.createElement('p');
      meta.className = 'plate-card__meta';
      meta.innerHTML = '<span>' + proj.id + '</span> / ' + proj.catLabel;

      var h = document.createElement('h3');
      h.className = 'plate-card__h';
      h.textContent = proj.title;

      var p = document.createElement('p');
      p.className = 'plate-card__p';
      p.textContent = proj.desc;

      btn.appendChild(matte);
      btn.appendChild(meta);
      btn.appendChild(h);
      btn.appendChild(p);
      art.appendChild(btn);
      platesView.appendChild(art);
    });
  };

  var syncArchive = function (announce) {
    var visible = getFilteredProjects();

    projects.forEach(function (p) {
      p.row.hidden = activeFilter !== 'all' && p.cat !== activeFilter;
    });

    if (visible.length && (!activeProj || visible.indexOf(activeProj) === -1)) {
      setPreview(visible[0]);
    }

    if (activeView === 'plates') renderPlates(visible);

    if (countVis) {
      countVis.textContent = 'Showing ' + visible.length + ' of ' + projects.length;
    }

    if (archiveStatus && announce) {
      archiveStatus.textContent = visible.length + (visible.length === 1 ? ' project shown' : ' projects shown');
    }
  };

  // Sync dynamic counts in filter tabs
  Array.prototype.forEach.call(document.querySelectorAll('[data-count-for]'), function (el) {
    var key = el.getAttribute('data-count-for');
    var n = key === 'all'
      ? projects.length
      : projects.filter(function (p) { return p.cat === key; }).length;
    el.textContent = String(n);
  });

  projects.forEach(function (proj) {
    var btn = proj.row.querySelector('.arch-row__btn');
    if (!btn) return;
    btn.addEventListener('pointerenter', function () { setPreview(proj); });
    btn.addEventListener('focus', function () { setPreview(proj); });
    btn.addEventListener('click', function () {
      setPreview(proj);
      openLightboxById(proj.id, btn);
    });
  });

  if (previewOpen) {
    previewOpen.addEventListener('click', function () {
      if (activeProj) openLightboxById(activeProj.id, previewOpen);
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      syncArchive(true);
    });
  });

  viewBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeView = btn.getAttribute('data-view') || 'index';
      viewBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (indexView) indexView.hidden = activeView !== 'index';
      if (platesView) platesView.hidden = activeView !== 'plates';
      if (activeView === 'plates') renderPlates(getFilteredProjects());
    });
  });

  /* ── Project Lightbox Inspector ─────────────────────────── */
  var lb           = document.getElementById('lightbox');
  var lbImg        = document.getElementById('lbImg');
  var lbMedia      = document.getElementById('lbMedia');
  var lbIdx        = document.getElementById('lbIdx');
  var lbTotal      = document.getElementById('lbTotal');
  var lbCat        = document.getElementById('lbCat');
  var lbTitle      = document.getElementById('lbTitle');
  var lbDesc       = document.getElementById('lbDesc');
  var lbTags       = document.getElementById('lbTags');
  var lbLiveLink   = document.getElementById('lbLiveLink');
  var lbScrollHint = document.getElementById('lbScrollHint');
  var lbPrev       = document.getElementById('lbPrev');
  var lbNext       = document.getElementById('lbNext');

  var lbList      = projects.slice();
  var lbCursor    = 0;
  var lastFocused = null;

  var renderLightbox = function (proj) {
    if (!lb || !proj) return;
    lbIdx.textContent = proj.id;
    if (lbTotal) lbTotal.textContent = String(projects.length);
    lbCat.textContent = proj.catLabel;
    lbTitle.textContent = proj.title;
    lbDesc.textContent = proj.desc;
    renderTagList(lbTags, proj.tags);
    if (lbLiveLink) {
      if (proj.url) {
        lbLiveLink.href = proj.url;
        lbLiveLink.hidden = false;
      } else {
        lbLiveLink.hidden = true;
      }
    }
    if (lbMedia) {
      lbMedia.classList.toggle('is-fullpage', !!proj.fullpage);
      lbMedia.scrollTop = 0;
    }
    if (lbScrollHint) {
      lbScrollHint.hidden = !proj.fullpage;
    }

    var curSrc = lbImg.getAttribute('src');
    lbImg.onload = function () {
      if (lbImg.getAttribute('src') === proj.src) clearFallback(lbMedia);
    };
    lbImg.onerror = function () {
      if (lbImg.getAttribute('src') === proj.src) {
        showFallback(lbMedia, proj.title, proj.id + ' · ' + proj.catLabel, proj.src);
      }
    };
    lbImg.alt = proj.alt;
    if (curSrc !== proj.src) {
      clearFallback(lbMedia);
      lbImg.src = proj.src;
    } else if (lbImg.complete && lbImg.naturalWidth === 0) {
      showFallback(lbMedia, proj.title, proj.id + ' · ' + proj.catLabel, proj.src);
    } else if (lbImg.complete && lbImg.naturalWidth > 0) {
      clearFallback(lbMedia);
    }
  };

  function openLightboxById(id, originEl) {
    if (!lb) return;
    var filtered = getFilteredProjects();
    var match = filtered.find(function (p) { return p.id === id; });
    if (match) {
      lbList = filtered;
      lbCursor = filtered.indexOf(match);
    } else {
      match = projects.find(function (p) { return p.id === id; });
      if (!match) return;
      lbList = projects;
      lbCursor = projects.indexOf(match);
    }
    lastFocused = originEl || null;
    renderLightbox(lbList[lbCursor]);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = lb.querySelector('[data-lb-close].lightbox__btn');
    if (closeBtn) closeBtn.focus();
  }

  var closeLightbox = function () {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  };

  var stepLightbox = function (dir) {
    if (!lbList.length) return;
    lbCursor = (lbCursor + dir + lbList.length) % lbList.length;
    renderLightbox(lbList[lbCursor]);
  };

  Array.prototype.forEach.call(document.querySelectorAll('.js-open-project'), function (btn) {
    btn.addEventListener('click', function () {
      openLightboxById(btn.getAttribute('data-project-id') || '01', btn);
    });
  });

  if (lb) {
    Array.prototype.forEach.call(lb.querySelectorAll('[data-lb-close]'), function (el) {
      el.addEventListener('click', closeLightbox);
    });
    if (lbPrev) lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener('click', function () { stepLightbox(1); });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          lb.querySelectorAll('a[href]:not([hidden]), button:not([disabled]):not([hidden])')
        ).filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ── Interactive Lead Flow Rail + Progress Bar ──────────── */
  var flowSteps    = Array.prototype.slice.call(document.querySelectorAll('#flowRail .flow-step'));
  var flowBar      = document.getElementById('flowProgressBar');
  var flowBarLabel = document.getElementById('flowProgressLabel');

  if (flowSteps.length) {
    var totalSteps = flowSteps.length;
    var selectStep = function (targetLi, index) {
      flowSteps.forEach(function (li) {
        var on = li === targetLi;
        li.classList.toggle('is-selected', on);
        var btn = li.querySelector('.flow-step__btn');
        var det = li.querySelector('.flow-step__detail');
        if (btn) btn.setAttribute('aria-expanded', String(on));
        if (det) det.hidden = !on;
      });
      if (flowBar) {
        flowBar.style.transform = 'scaleX(' + ((index + 1) / totalSteps).toFixed(3) + ')';
      }
      if (flowBarLabel) {
        var num = String(index + 1).padStart(2, '0');
        flowBarLabel.textContent = 'Step ' + num + ' of ' + String(totalSteps).padStart(2, '0');
      }
    };
    flowSteps.forEach(function (li, idx) {
      var btn = li.querySelector('.flow-step__btn');
      if (btn) btn.addEventListener('click', function () { selectStep(li, idx); });
    });
  }

  /* ── One-click Copy Email Affordance ────────────────────── */
  Array.prototype.forEach.call(document.querySelectorAll('.copy-btn[data-copy]'), function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy') || '';
      if (!navigator.clipboard || !value) return;
      navigator.clipboard.writeText(value).then(function () {
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        window.setTimeout(function () {
          btn.textContent = label;
          btn.classList.remove('is-copied');
        }, 1800);
      }).catch(function () {});
    });
  });

  /* ── Message counter ────────────────────────────────────── */
  var msg   = document.getElementById('msg');
  var count = document.getElementById('count');
  if (msg && count) {
    msg.addEventListener('input', function () {
      count.textContent = String(msg.value.length);
    });
  }

  /* ── Contact form validation & FormSubmit AJAX ──────────── */
  var form   = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var live   = document.getElementById('formLive');

  if (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll('[required]'));
    form.setAttribute('novalidate', '');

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

    var tried = false;

    var say = function (text, bad) {
      if (status) {
        status.textContent = text;
        status.classList.toggle('is-bad', !!bad);
      }
      if (live) live.textContent = text;
    };

    var check = function (field) {
      var ok   = field.checkValidity();
      var note = errs[field.id];
      field.setAttribute('aria-invalid', String(!ok));
      if (note) {
        note.textContent = ok ? '' : field.validationMessage;
        note.hidden = ok;
      }
      return ok;
    };

    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        if (tried || field.value !== '') check(field);
      });
      field.addEventListener('input', function () {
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

      if (/YOUR_FORM_ID|example\.com/.test(form.getAttribute('action') || '')) {
        e.preventDefault();
        var val = function (name) {
          var el = form.elements[name];
          return el && el.value ? el.value.trim() : '';
        };
        var body = [
          'Name:    ' + val('Name'),
          'Email:   ' + val('Email'),
          'Phone:   ' + (val('Phone') || '—'),
          'Company: ' + (val('Company') || '—'),
          'Needs:   ' + val('Needs'),
          '',
          val('Message')
        ].join('\r\n');

        window.location.href = 'mailto:reynald.rubias@gmail.com'
          + '?subject=' + encodeURIComponent('Project enquiry — ' + val('Name'))
          + '&body='    + encodeURIComponent(body);
        say('Opening your email app…');
        return;
      }

      if (!window.fetch) return;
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
          relax();
          form.submit();
        });
    });
  }

  /* ── Footer year ────────────────────────────────────────── */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ── Print: expand every FAQ, then restore ──────────────── */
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
