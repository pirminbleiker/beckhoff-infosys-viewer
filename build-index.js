// Hierarchical index builder for Beckhoff InfoSys offline viewer
// Usage: node build-index.js
// Produces pages-index.json with {tree, pages} where tree is a nested directory structure.
// Configure ROOTS to limit scope (avoid scanning entire repo if not needed).
// Exclusion patterns reduce noise (assets, images, css, js, numeric temp names etc.).
const fs = require('fs');
const path = require('path');

// Dynamic root detection: scan top-level directories and include those matching patterns.
const ROOT_NAME_REGEX = /^(bk|tc|tf|te)\w+/i; // Beckhoff/TwinCAT prefixes
const TOP_ENTRIES = fs.readdirSync(__dirname, { withFileTypes: true });
const ROOTS = TOP_ENTRIES
  .filter(d => d.isDirectory() && ROOT_NAME_REGEX.test(d.name))
  .map(d => path.join(__dirname, d.name));
if (ROOTS.length === 0) {
  console.warn('WARN: Keine passenden Root-Verzeichnisse gefunden, fallback auf bkinfosys3');
  ROOTS.push(path.join(__dirname, 'bkinfosys3'));
}

const OUTPUT = path.join(__dirname, 'pages-index.json');

// Exclusions: directory names and file regex patterns
const EXCLUDE_DIR = new Set(['images', 'img', 'css', 'js', 'assets', 'ico']);
const LANG_CODE_REGEX = /^[0-9]{4}$/; // e.g. 1033, 2052 ...
// Container directories to flatten (do not show in navigation) when they only serve as structural shells
const FLATTEN_DIR_NAMES = new Set(['html']);
const EXCLUDE_FILE_REGEX = /(\.bak$|\.tmp$|^index\.html$)/i;

function readTitle(fullPath, fallbackName) {
  try {
    const content = fs.readFileSync(fullPath, 'utf8');
    const m = content.match(/<title>([^<]+)<\/title>/i);
    if (m) return m[1].trim();
  } catch (_) {}
  return fallbackName;
}

function buildTree(rootAbs) {
  const rootName = path.basename(rootAbs);
  function walk(dirAbs) {
    const entries = fs.readdirSync(dirAbs, { withFileTypes: true });
    const children = [];
    for (const e of entries) {
      const full = path.join(dirAbs, e.name);
      const relFromRoot = path.relative(rootAbs, full).replace(/\\/g, '/');
      const prefixedPath = relFromRoot ? `${rootName}/${relFromRoot}` : rootName; // always include rootName prefix
      if (e.isDirectory()) {
        if (EXCLUDE_DIR.has(e.name.toLowerCase())) continue;
        children.push({
          name: e.name,
          type: 'dir',
          path: prefixedPath,
          children: walk(full)
        });
      } else if (/\.html?$/i.test(e.name)) {
        if (EXCLUDE_FILE_REGEX.test(e.name)) continue;
        const title = readTitle(full, e.name);
        children.push({
          name: e.name,
          type: 'file',
          title,
          path: prefixedPath
        });
      }
    }
    children.sort((a,b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      const ta = a.type === 'file' ? a.title.toLowerCase() : a.name.toLowerCase();
      const tb = b.type === 'file' ? b.title.toLowerCase() : b.name.toLowerCase();
      return ta.localeCompare(tb);
    });
    // Flatten language-code & container directories: replace them by their children
    function flatten(list) {
      const out = [];
      for (const child of list) {
        if (child.type === 'dir' && (LANG_CODE_REGEX.test(child.name) || FLATTEN_DIR_NAMES.has(child.name.toLowerCase()))) {
          // Lift its children recursively applying flatten again to catch chains like 1033/html
          const grandChildren = child.children ? flatten(child.children) : [];
          grandChildren.forEach(gc => out.push(gc));
        } else {
          // Also attempt recursive flattening within child.children
          if (child.type === 'dir' && child.children && child.children.length) {
            child.children = flatten(child.children);
          }
          out.push(child);
        }
      }
      return out;
    }
    return flatten(children);
  }
  return {
    name: rootName,
    type: 'dir',
    path: rootName,
    children: walk(rootAbs)
  };
}

function flattenTree(tree) {
  const pages = [];
  function visit(node) {
    if (node.type === 'file') pages.push({ title: node.title, path: node.path });
    if (node.children) node.children.forEach(visit);
  }
  visit(tree);
  return pages;
}

function build() {
  const trees = ROOTS.map(r => buildTree(r));
  const pages = trees.flatMap(t => flattenTree(t));
  const data = {
    generated: true,
    generatedAt: new Date().toISOString(),
    roots: ROOTS.map(r => path.relative(__dirname, r).replace(/\\/g, '/')),
    count: pages.length,
    tree: trees,
    pages
  };
  fs.writeFileSync(OUTPUT, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Indexed ${pages.length} pages across ${trees.length} roots -> ${OUTPUT}`);
}

build();