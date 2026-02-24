/**
 * Tab Group Bookmarks - Custom bookmarks page logic
 */

const treeEl = document.getElementById('bookmark-tree');
const editPanel = document.getElementById('edit-panel');
const editTitleEl = document.getElementById('edit-title');
const editName = document.getElementById('edit-name');
const editUrl = document.getElementById('edit-url');
const editOpenInGroup = document.getElementById('edit-open-in-group');
const editSave = document.getElementById('edit-save');
const editCancel = document.getElementById('edit-cancel');

let prefs = {};
let editingId = null;

// SVG for "tab + plus" indicator (tab outline with + inside)
const INDICATOR_SVG = `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <path d="M2 3h10v1H2V3zm0 2h12v8H2V5z" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <rect x="6" y="7" width="4" height="4" fill="none" stroke="currentColor" stroke-width="1"/>
  <path d="M7.5 9v2M9 7.5h2" stroke="currentColor" stroke-width="1"/>
</svg>`;

// ---------------------------------------------------------------------------
// Load and render
// ---------------------------------------------------------------------------

async function loadPreferences() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'getPreferences' }, (response) => {
      prefs = response || {};
      resolve(prefs);
    });
  });
}

async function toggleOpenInGroup(bookmarkId) {
  const current = !!prefs[bookmarkId]?.openInGroup;
  await new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: 'setBookmarkOpenInGroup', bookmarkId, openInGroup: !current },
      () => resolve()
    );
  });
  await loadPreferences();
  await refreshTree();
}

function renderTree(nodes, depth = 0) {
  const fragment = document.createDocumentFragment();
  for (const node of nodes) {
    if (node.url) {
      fragment.appendChild(renderBookmark(node));
    } else {
      fragment.appendChild(renderFolder(node));
    }
  }
  return fragment;
}

function renderFolder(node) {
  const li = document.createElement('li');
  li.className = 'tree-item tree-item-folder';
  li.setAttribute('data-id', node.id);

  const head = document.createElement('div');
  head.className = 'tree-item-head';
  head.setAttribute('role', 'button');
  head.setAttribute('tabindex', '0');
  head.setAttribute('aria-expanded', 'true');

  const label = document.createElement('span');
  label.className = 'tree-item-label';
  label.textContent = node.title || 'Untitled folder';

  head.appendChild(label);
  li.appendChild(head);

  if (node.children && node.children.length) {
    const childList = document.createElement('ul');
    childList.className = 'tree-list';
    childList.appendChild(renderTree(node.children));
    li.appendChild(childList);
  }

  head.addEventListener('click', (e) => {
    e.preventDefault();
    const childList = li.querySelector('.tree-list');
    if (childList) {
      const expanded = head.getAttribute('aria-expanded') !== 'false';
      childList.style.display = expanded ? 'none' : '';
      head.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    }
  });

  return li;
}

function renderBookmark(node) {
  const li = document.createElement('li');
  li.className = 'tree-item tree-item-link';
  li.setAttribute('data-id', node.id);

  const head = document.createElement('div');
  head.className = 'tree-item-head';
  head.setAttribute('role', 'link');
  head.setAttribute('tabindex', '0');

  const label = document.createElement('span');
  label.className = 'tree-item-label';
  label.textContent = node.title || node.url || 'Untitled';

  const openInGroup = !!prefs[node.id]?.openInGroup;

  head.appendChild(label);

  // Toggle "Open in new tab group" — one-click to set or clear
  const groupToggleBtn = document.createElement('button');
  groupToggleBtn.type = 'button';
  groupToggleBtn.className = 'btn-icon group-toggle' + (openInGroup ? ' is-active' : '');
  groupToggleBtn.title = openInGroup ? 'Opens in new tab group (click to turn off)' : 'Open in new tab group (click to set)';
  groupToggleBtn.setAttribute('aria-label', openInGroup ? 'Opens in new tab group; click to turn off' : 'Click to open this bookmark in a new tab group');
  groupToggleBtn.setAttribute('aria-pressed', openInGroup ? 'true' : 'false');
  groupToggleBtn.innerHTML = INDICATOR_SVG;
  groupToggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleOpenInGroup(node.id);
  });
  head.appendChild(groupToggleBtn);

  const actions = document.createElement('span');
  actions.className = 'tree-item-actions';
  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn-icon';
  editBtn.textContent = 'Edit';
  editBtn.setAttribute('aria-label', 'Edit bookmark');
  editBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openEditPanel(node);
  });
  actions.appendChild(editBtn);
  head.appendChild(actions);

  head.addEventListener('click', (e) => {
    if (e.target.closest('.btn-icon') || e.target.closest('.group-toggle')) return;
    e.preventDefault();
    if (openInGroup) {
      chrome.runtime.sendMessage({ type: 'openInTabGroup', bookmarkId: node.id }, () => {});
    } else {
      window.open(node.url, '_blank', 'noopener');
    }
  });

  head.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (openInGroup) {
        chrome.runtime.sendMessage({ type: 'openInTabGroup', bookmarkId: node.id }, () => {});
      } else {
        window.open(node.url, '_blank', 'noopener');
      }
    }
  });

  li.appendChild(head);
  return li;
}

function openEditPanel(node) {
  editingId = node.id;
  editTitleEl.textContent = 'Edit bookmark';
  editName.value = node.title || '';
  editUrl.value = node.url || '';
  editOpenInGroup.checked = !!prefs[node.id]?.openInGroup;
  editPanel.classList.remove('hidden');
  editName.focus();
}

function closeEditPanel() {
  editPanel.classList.add('hidden');
  editingId = null;
}

async function saveEdit() {
  if (!editingId) return;
  const title = editName.value.trim();
  const url = editUrl.value.trim();
  const openInGroup = editOpenInGroup.checked;

  await new Promise((resolve, reject) => {
    chrome.bookmarks.update(editingId, { title: title || 'Untitled', url: url || 'about:blank' }, (node) => {
      if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
      else resolve(node);
    });
  });

  await new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: 'setBookmarkOpenInGroup', bookmarkId: editingId, openInGroup },
      () => resolve()
    );
  });

  await loadPreferences();
  await refreshTree();
  closeEditPanel();
}

async function refreshTree() {
  const tree = await new Promise((resolve, reject) => {
    chrome.bookmarks.getTree((nodes) => {
      if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
      else resolve(nodes);
    });
  });
  treeEl.innerHTML = '';
  if (!tree || !tree.length) return;

  const root = tree[0];
  let topLevel = root.children;
  // getTree may not populate children in overridden bookmarks page; use getSubTree for full tree
  if (!topLevel || !topLevel.length) {
    const result = await new Promise((resolve, reject) => {
      chrome.bookmarks.getSubTree(root.id, (nodes) => {
        if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
        else resolve(nodes);
      });
    });
    if (result && result.length) topLevel = result[0].children;
  }
  if (topLevel && topLevel.length) {
    treeEl.appendChild(renderTree(topLevel));
  }
}

// ---------------------------------------------------------------------------
// Init and listeners
// ---------------------------------------------------------------------------

editSave.addEventListener('click', () => saveEdit());
editCancel.addEventListener('click', closeEditPanel);

editPanel.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeEditPanel();
});

chrome.bookmarks.onCreated.addListener(refreshTree);
chrome.bookmarks.onChanged.addListener(refreshTree);
chrome.bookmarks.onMoved.addListener(refreshTree);
chrome.bookmarks.onRemoved.addListener(refreshTree);

(async () => {
  await loadPreferences();
  await refreshTree();
})();
