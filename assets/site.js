(function () {
  'use strict';

  var urlLang = new URLSearchParams(window.location.search).get('lang');
  var state = { lang: urlLang === 'ar' || urlLang === 'en' ? urlLang : (localStorage.getItem('site-lang') || 'en') };

  function fetchJSON(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error('Failed to load ' + path);
      return r.json();
    });
  }

  function other() {
    return state.lang === 'en' ? 'ar' : 'en';
  }

  function pick(obj, base) {
    var v = obj[base + '_' + state.lang];
    if (v && String(v).trim()) return v;
    return obj[base + '_' + other()] || '';
  }

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en]').forEach(function (el) {
      var v = state.lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (v !== null) el.textContent = v;
    });
    document.getElementById('lang-toggle').textContent = state.lang === 'ar' ? 'EN' : 'عربي';
  }

  function setTextOrHide(id, value) {
    var el = document.getElementById(id);
    if (!el) return;
    if (value && String(value).trim()) {
      el.textContent = value;
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  }

  function renderSite(site) {
    var photo = document.getElementById('hero-photo');
    if (site.photo && String(site.photo).trim()) {
      photo.src = site.photo;
      photo.hidden = false;
    } else {
      photo.hidden = true;
    }
    setTextOrHide('nav-name', pick(site, 'name'));
    setTextOrHide('hero-name', pick(site, 'name'));
    setTextOrHide('hero-tagline', pick(site, 'tagline'));
    setTextOrHide('hero-about', pick(site, 'about'));
    var cred = document.getElementById('hero-credential');
    var credText = pick(site, 'credential');
    var collegeName = pick(site, 'college');
    var collegeUrl = site['college_url_' + state.lang] || site['college_url_' + other()] || '';
    cred.innerHTML = '';
    if (credText) {
      if (site.diploma_url && String(site.diploma_url).trim()) {
        var dl = document.createElement('a');
        dl.href = site.diploma_url;
        dl.target = '_blank';
        dl.rel = 'noopener';
        dl.textContent = credText;
        cred.appendChild(dl);
      } else {
        cred.appendChild(document.createTextNode(credText));
      }
      if (collegeName) {
        cred.appendChild(document.createTextNode(' - '));
        if (collegeUrl) {
          var cl = document.createElement('a');
          cl.href = collegeUrl;
          cl.target = '_blank';
          cl.rel = 'noopener';
          cl.textContent = collegeName;
          cred.appendChild(cl);
        } else {
          cred.appendChild(document.createTextNode(collegeName));
        }
      }
      cred.hidden = false;
    } else {
      cred.hidden = true;
    }

    var wrap = document.getElementById('contact-links');
    wrap.innerHTML = '';
    var links = [];
    if (site.email) links.push({ href: 'mailto:' + site.email, label: state.lang === 'ar' ? 'البريد الإلكتروني' : 'Email' });
    if (site.whatsapp) links.push({ href: 'https://wa.me/' + String(site.whatsapp).replace(/[^0-9]/g, ''), label: state.lang === 'ar' ? 'واتساب' : 'WhatsApp' });
    if (site.telegram) links.push({ href: 'https://t.me/' + String(site.telegram).replace(/^@/, ''), label: state.lang === 'ar' ? 'تيليجرام' : 'Telegram' });
    if (site.github) links.push({ href: site.github, label: 'GitHub' });
    links.forEach(function (l) {
      var a = document.createElement('a');
      a.className = 'contact-btn';
      a.href = l.href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = l.label;
      wrap.appendChild(a);
    });
  }

  function hideIfEmpty(sectionId, isEmpty) {
    var sec = document.getElementById(sectionId);
    if (sec) sec.hidden = !!isEmpty;
    var link = document.querySelector('.nav-links a[href="#' + sectionId + '"]');
    if (link) link.hidden = !!isEmpty;
  }

  function renderServices(data) {
    var grid = document.getElementById('services-grid');
    grid.innerHTML = '';
    var items = data.services || [];
    hideIfEmpty('services', items.length === 0);
    items.forEach(function (s) {
      var card = document.createElement('article');
      card.className = 'card';

      var h = document.createElement('h3');
      h.textContent = pick(s, 'title');
      card.appendChild(h);

      var desc = document.createElement('p');
      desc.textContent = pick(s, 'description');
      card.appendChild(desc);

      grid.appendChild(card);
    });
  }

  function renderProjects(data) {
    var grid = document.getElementById('projects-grid');
    grid.innerHTML = '';
    var items = data.projects || [];
    hideIfEmpty('projects', items.length === 0);
    items.forEach(function (p) {
      var card = document.createElement('article');
      card.className = 'card';

      var h = document.createElement('h3');
      h.textContent = pick(p, 'title');
      card.appendChild(h);

      var desc = document.createElement('p');
      desc.textContent = pick(p, 'summary');
      card.appendChild(desc);

      if (Array.isArray(p.tags) && p.tags.length) {
        var tags = document.createElement('div');
        tags.className = 'card-tags';
        p.tags.forEach(function (t) {
          var s = document.createElement('span');
          s.className = 'tag';
          s.textContent = t;
          tags.appendChild(s);
        });
        card.appendChild(tags);
      }

      if (p.link) {
        var a = document.createElement('a');
        a.className = 'card-link';
        a.href = p.link;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = state.lang === 'ar' ? 'عرض المشروع' : 'View project';
        card.appendChild(a);
      }

      grid.appendChild(card);
    });
  }

  function renderCourses(data) {
    var list = document.getElementById('courses-list');
    list.innerHTML = '';
    var items = data.courses || [];
    hideIfEmpty('courses', items.length === 0);
    items.forEach(function (c) {
      var row = document.createElement('div');
      row.className = 'course';

      var head = document.createElement('div');
      head.className = 'course-header';

      var title = document.createElement('span');
      title.className = 'course-title';
      title.textContent = pick(c, 'title');
      head.appendChild(title);

      var provider = document.createElement('span');
      provider.className = 'course-provider';
      provider.textContent = c.provider || '';
      head.appendChild(provider);

      row.appendChild(head);

      var descText = pick(c, 'description');
      if (descText) {
        var desc = document.createElement('p');
        desc.className = 'course-desc';
        desc.textContent = descText;
        row.appendChild(desc);
      }

      list.appendChild(row);
    });
  }

  function renderAll(content) {
    applyStaticText();
    renderSite(content.site);
    renderServices(content.services);
    renderProjects(content.projects);
    renderCourses(content.courses);
    var hasContact = content.site.email || content.site.whatsapp || content.site.telegram || content.site.github;
    hideIfEmpty('contact', !hasContact);
  }

  function init() {
    var content = {};
    Promise.all([
      fetchJSON('content/site.json'),
      fetchJSON('content/services.json'),
      fetchJSON('content/projects.json'),
      fetchJSON('content/courses.json')
    ]).then(function (results) {
      content.site = results[0];
      content.services = results[1];
      content.projects = results[2];
      content.courses = results[3];
      renderAll(content);

      document.getElementById('lang-toggle').addEventListener('click', function () {
        state.lang = other();
        localStorage.setItem('site-lang', state.lang);
        renderAll(content);
      });
    }).catch(function (err) {
      console.error(err);
    });
  }

  init();
})();
