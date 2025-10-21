// Offline Viewer POC Logic
// Minimal navigation + dynamic HTML injection + path normalization
(function() {
  // Provide stubs for legacy HelpViewer functions the imported pages might expect
  if (!window.renderNav) window.renderNav = function(){}; // legacy no-op
  if (!window.setToolbarState) window.setToolbarState = function(){};
  if (!window.UpdateHeader) window.UpdateHeader = function(){};
  window.addEventListener('error', e => {
    if (/renderNav is not defined/.test(e.message)) {
      console.warn('Legacy script referencing renderNav ignored');
      e.preventDefault();
    }
  }, { passive: true });
  let pages = [];
  let treeRoots = [];
  // Load hierarchical index
  fetch('pages-index.json')
    .then(r => r.json())
    .then(idx => {
      pages = idx.pages || [];
      treeRoots = idx.tree || [];
      renderTree(treeRoots);
      if (pages.length) loadPage(pages[0].path);
    })
    .catch(err => {
      console.warn('Konnte pages-index.json nicht laden, verwende Fallback.', err);
      pages = [ { title: 'Intro', path: 'bkinfosys3/1033/html/bkinfosys_intro.htm' } ];
      treeRoots = [{ name: 'Fallback', type: 'dir', path: 'fallback', children: pages.map(p => ({ name: p.title, type: 'file', title: p.title, path: p.path })) }];
      renderTree(treeRoots);
    });

  const navListEl = document.getElementById('nav-list');
  const contentEl = document.getElementById('content');
  const searchEl = document.getElementById('search');
  const statusEl = document.getElementById('status');
  const breadcrumbEl = document.getElementById('breadcrumb');

  let currentPath = null;

  // Track broken resources (currently only images) across session
  const brokenResources = new Set();
  // Map GUID (Microsoft.Help.Id) -> page path (lazy populated)
  const guidMap = new Map();
  let guidScanInProgress = false;
  const MAX_GUID_SCAN = 30000; // cap initial background scan

  function renderTree(roots, filter = '') {
    navListEl.innerHTML = '';
    const f = filter.trim().toLowerCase();
    const filteredRoots = f ? filterTree(roots, f) : roots;
    filteredRoots.forEach(root => {
      const rootEl = createNodeElement(root, f, true);
      navListEl.appendChild(rootEl);
    });
    if (!navListEl.children.length) {
      const li = document.createElement('li');
      li.style.opacity = '.6';
      li.textContent = 'Keine Treffer';
      navListEl.appendChild(li);
    }
  }

  function filterTree(roots, f) {
    function recurse(node) {
      const match = matchesFilter(node, f);
      if (node.type === 'file') return match ? { ...node } : null;
      const kids = node.children ? node.children.map(recurse).filter(Boolean) : [];
      if (match || kids.length) {
        return { ...node, children: kids, // collapsed= false for filtered result
          _forceExpanded: true };
      }
      return null;
    }
    return roots.map(recurse).filter(Boolean);
  }

  function createNodeElement(node, filter, isRoot = false) {
    const li = document.createElement('li');
    li.className = 'node ' + node.type;
    if (node.type === 'dir') {
      const btn = document.createElement('button');
      btn.textContent = node.name;
      btn.classList.add('dir-btn');
      btn.addEventListener('click', () => {
        const expanded = li.classList.toggle('expanded');
        if (expanded) {
          // Lazy render children if not yet rendered
          if (!li.dataset.childrenLoaded) {
            li.dataset.childrenLoaded = 'true';
            if (node.children && node.children.length) {
              const ul = document.createElement('ul');
              ul.className = 'dir-children';
              node.children.forEach(ch => {
                if (filter && !matchesFilter(ch, filter)) return;
                ul.appendChild(createNodeElement(ch, filter));
              });
              li.appendChild(ul);
            }
          }
        }
      });
      li.appendChild(btn);
      // For initial render or forced expand create children immediately
      if ((isRoot || node._forceExpanded) && node.children && node.children.length) {
        const ul = document.createElement('ul');
        ul.className = 'dir-children';
        node.children.forEach(ch => {
          if (filter && !matchesFilter(ch, filter)) return;
          ul.appendChild(createNodeElement(ch, filter));
        });
        li.appendChild(ul);
        li.dataset.childrenLoaded = 'true';
      }
      // Auto expand root & filtered expanded nodes
      if (isRoot || node._forceExpanded) li.classList.add('expanded');
    } else if (node.type === 'file') {
      if (filter && !matchesFilter(node, filter)) return document.createDocumentFragment();
      const btn = document.createElement('button');
      btn.textContent = node.title || node.name;
      btn.dataset.path = node.path;
      if (node.path === currentPath) btn.classList.add('active');
      btn.addEventListener('click', () => loadPage(node.path));
      li.appendChild(btn);
    }
    return li;
  }

  function matchesFilter(node, filter) {
    const text = (node.title || node.name || '').toLowerCase();
    const p = (node.path || '').toLowerCase();
    return text.includes(filter) || p.includes(filter);
  }

  async function loadPage(path) {
    statusEl.textContent = 'Lade…';
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error(response.status + ' ' + response.statusText);
      const raw = await response.text();
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      const body = doc.body;
      // Inject body children (avoid duplicating <body> tag)
      contentEl.innerHTML = '';
      Array.from(body.children).forEach(ch => {
        // Skip inline scripts to avoid executing legacy HelpViewer code expecting original framework
        if (ch.tagName === 'SCRIPT' && !ch.getAttribute('src')) return;
        // Allow external script tags? For now skip all to reduce errors:
        if (ch.tagName === 'SCRIPT') return;
        contentEl.appendChild(ch);
      });
      normalizeResources(contentEl, path);
      decorateInternalLinks(contentEl, path);
      monitorResources(contentEl); // attach error handlers for images
      currentPath = path;
      // Re-render tree to update active highlight
      renderTree(treeRoots, searchEl.value);
      updateBreadcrumb(path);
      triggerHighlight();
      updateStatus();
      contentEl.focus();
      const activeBtn = navListEl.querySelector('button.active');
      if (activeBtn) {
        activeBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    } catch (err) {
      contentEl.innerHTML = `<div style="color:#ff6a3d">Fehler beim Laden: ${escapeHtml(err.message)}</div>`;
      statusEl.textContent = 'Fehler';
      updateStatus();
      console.warn('Load error', err);
    }
  }

  function normalizeResources(container, pagePath) {
    const pageDir = pagePath.split('/').slice(0, -1).join('/');
    const imgs = container.querySelectorAll('img[src]');
    imgs.forEach(img => {
      const src = img.getAttribute('src');
      if (!src) return;
      if (src.startsWith('/')) {
        // Leading slash -> treat as relative to project root
        img.src = '.' + src; // './bkinfosys3/...'
      }
    });
    const links = container.querySelectorAll('link[href]');
    links.forEach(l => {
      const href = l.getAttribute('href');
      if (!href) return;
      if (href.startsWith('/')) l.href = '.' + href;
    });
    const scripts = container.querySelectorAll('script[src]');
    scripts.forEach(s => {
      const src = s.getAttribute('src');
      if (src && src.startsWith('/')) s.src = '.' + src;
    });
  }

  function decorateInternalLinks(container, pagePath) {
    container.querySelectorAll('a[href]')
      .forEach(a => {
        const href = a.getAttribute('href');
        if (!href) return;
        if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) return; // external
        if (href.startsWith('#')) return; // anchor
        // ms-xhelp GUID links
        if (href.startsWith('ms-xhelp://')) {
          const guidMatch = /[?&]Id=([^&]+)/i.exec(href);
          if (guidMatch) {
            const guid = decodeURIComponent(guidMatch[1]);
            a.classList.add('ms-xhelp-link');
            a.addEventListener('click', ev => {
              ev.preventDefault();
              resolveGuidAndNavigate(guid, a);
            });
            if (guidMap.has(guid)) a.dataset.resolvedPath = guidMap.get(guid);
            else if (!guidScanInProgress) startGuidScan();
          }
          return;
        }
        // Normalize leading slash
        let normalized = href.startsWith('/') ? '.' + href : href;
        // If it ends with .htm/.html treat as internal page
        if (/\.html?$/.test(normalized)) {
          a.addEventListener('click', ev => {
            ev.preventDefault();
            loadPage(normalized);
          });
        }
      });
  }

  function updateBreadcrumb(path) {
    breadcrumbEl.innerHTML = '';
    const parts = path.split('/');
    // Suppress language code directories and generic html containers in breadcrumb
    const filteredParts = parts.filter((p, idx) => {
      if (/^[0-9]{4}$/.test(p)) return false; // language code
      if (p.toLowerCase() === 'html') return false; // structural container
      return true;
    });
    let accum = [];
    filteredParts.forEach((part, idx) => {
      accum.push(part);
      const span = document.createElement('span');
      span.textContent = part;
      span.className = 'crumb';
      if (idx === filteredParts.length - 1) span.classList.add('active');
      breadcrumbEl.appendChild(span);
      if (idx < filteredParts.length - 1) {
        const sep = document.createElement('span');
        sep.textContent = '/';
        sep.className = 'sep';
        breadcrumbEl.appendChild(sep);
      }
    });
  }

  function triggerHighlight() {
    if (window.PR && typeof window.PR.prettyPrint === 'function') {
      // Delay to ensure DOM injection complete
      setTimeout(() => {
        try { window.PR.prettyPrint(); } catch (e) { console.warn('Highlight error', e); }
      }, 0);
    }
  }

  // Monitor image resources for load errors & update status footer
  function monitorResources(container) {
    container.querySelectorAll('img').forEach(img => {
      if (img.__monitored) return; // avoid duplicate listeners
      img.__monitored = true;
      img.addEventListener('error', () => {
        // Normalize src for tracking
        const src = img.getAttribute('src');
        if (src && !brokenResources.has(src)) {
          brokenResources.add(src);
          img.classList.add('broken-resource');
          img.title = (img.title ? img.title + '\n' : '') + 'Broken image resource';
          console.warn('[viewer] Broken image resource:', src);
          updateStatus();
        }
      }, { passive: true });
    });
  }

  function updateStatus() {
    const count = brokenResources.size;
    let base = 'Fertig';
    if (statusEl.textContent.startsWith('Fehler')) {
      base = statusEl.textContent; // preserve error state wording
    }
    const unresolved = document.querySelectorAll('.unresolved-guid').length;
    const parts = [];
    if (count) parts.push(`Broken images: ${count}`);
    if (unresolved) parts.push(`Unresolved GUID links: ${unresolved}`);
    statusEl.textContent = parts.length ? `${base} · ${parts.join(' · ')}` : base;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  }

  // Search filtering
  searchEl.addEventListener('input', () => {
    renderTree(treeRoots, searchEl.value.toLowerCase());
  });

  // Initial nav will render after index fetch
  updateStatus();
  // GUID scanning utilities
  function startGuidScan() {
    if (guidScanInProgress) return;
    guidScanInProgress = true;
    let idx = 0;
    const batchSize = 20;
    async function next() {
      if (idx >= pages.length || idx >= MAX_GUID_SCAN) { guidScanInProgress = false; updateStatus(); return; }
      const slice = pages.slice(idx, idx + batchSize);
      idx += batchSize;
      await Promise.all(slice.map(async p => {
        try {
          const resp = await fetch(p.path);
          if (!resp.ok) return;
          const text = await resp.text();
          const idMatch = /<meta[^>]+name=["']Microsoft.Help.Id["'][^>]+content=["']([^"']+)["'][^>]*>/i.exec(text);
          if (idMatch) {
            const guid = idMatch[1].trim();
            if (guid && !guidMap.has(guid)) guidMap.set(guid, p.path);
          }
        } catch(e) { /* ignore */ }
      }));
      setTimeout(next, 40);
    }
    next();
  }

  async function resolveGuidAndNavigate(guid, anchorEl) {
    if (guidMap.has(guid)) {
      loadPage(guidMap.get(guid));
      return;
    }
    if (guidScanInProgress) {
      // Wait and retry
      setTimeout(() => resolveGuidAndNavigate(guid, anchorEl), 250);
      return;
    }
    if (!guidScanInProgress && guidMap.size === 0) {
      startGuidScan();
      setTimeout(() => resolveGuidAndNavigate(guid, anchorEl), 300);
      return;
    }
    anchorEl.classList.add('unresolved-guid');
    updateStatus();
    console.warn('[viewer] GUID unresolved:', guid);
  }

  // Theme toggle
  const savedTheme = localStorage.getItem('viewerTheme');
  if (savedTheme === 'light') document.body.classList.add('theme-light');
  const toggleBtn = document.getElementById('theme-toggle');
  function updateToggleLabel() {
    if (!toggleBtn) return;
    const light = document.body.classList.contains('theme-light');
    toggleBtn.textContent = light ? '🌙 Dark' : '☀︎ Light';
    toggleBtn.title = light ? 'Zu dunklem Theme wechseln' : 'Zu hellem Theme wechseln';
  }
  if (toggleBtn) {
    updateToggleLabel();
    toggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('theme-light');
      localStorage.setItem('viewerTheme', document.body.classList.contains('theme-light') ? 'light' : 'dark');
      updateToggleLabel();
    });
  }
})();
