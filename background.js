/**
 * Tab Group Bookmarks - Background Service Worker
 * Handles opening in tab groups from the bookmarks page and from the bookmark bar.
 */

const STORAGE_KEY = 'tabGroupBookmarks';

// Tabs we created from the extension (bookmarks page) — don't re-group when they load
const ourCreatedTabIds = new Set();
// Tabs we already grouped (from bar) — avoid double group on multiple onUpdated
const tabIdsAlreadyGrouped = new Set();

// ---------------------------------------------------------------------------
// Open bookmark in new tab group (used by custom bookmarks page)
// ---------------------------------------------------------------------------

async function openBookmarkInNewTabGroup(bookmarkId) {
  const node = await getBookmarkNode(bookmarkId);
  if (!node || !node.url) return;

  const tab = await chrome.tabs.create({ url: node.url, active: true });
  ourCreatedTabIds.add(tab.id);
  setTimeout(() => ourCreatedTabIds.delete(tab.id), 5000);

  await chrome.tabs.group({ tabIds: tab.id });
}

function getBookmarkNode(id) {
  return new Promise((resolve) => {
    chrome.bookmarks.get(id, (nodes) => {
      if (chrome.runtime.lastError || !nodes.length) {
        resolve(null);
        return;
      }
      resolve(nodes[0]);
    });
  });
}

// ---------------------------------------------------------------------------
// Storage helpers (used by bookmarks page via messaging)
// ---------------------------------------------------------------------------

async function getPreferences() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] || {};
}

async function setBookmarkOpenInGroup(bookmarkId, openInGroup) {
  const prefs = await getPreferences();
  if (openInGroup) {
    prefs[bookmarkId] = { openInGroup: true };
  } else {
    delete prefs[bookmarkId];
  }
  await chrome.storage.local.set({ [STORAGE_KEY]: prefs });
}

// ---------------------------------------------------------------------------
// Bookmark bar: when a new tab's URL matches a designated bookmark, put it in a new group
// (We can't intercept the bar click; we detect by URL after the tab is created.)
// ---------------------------------------------------------------------------

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!tab.url || tab.url === 'about:blank' || tab.url.startsWith('chrome-extension://')) return;
  if (ourCreatedTabIds.has(tabId)) {
    ourCreatedTabIds.delete(tabId);
    return;
  }
  if (tabIdsAlreadyGrouped.has(tabId)) return;

  const prefs = await getPreferences();
  const designatedIds = Object.keys(prefs).filter((id) => prefs[id]?.openInGroup);
  if (designatedIds.length === 0) return;

  const nodes = await getBookmarkNodes(designatedIds);
  const match = nodes.find((n) => n.url && n.url === tab.url);
  if (!match) return;

  tabIdsAlreadyGrouped.add(tabId);
  setTimeout(() => tabIdsAlreadyGrouped.delete(tabId), 10000);

  try {
    await chrome.tabs.group({ tabIds: tabId });
  } catch (_) {
    tabIdsAlreadyGrouped.delete(tabId);
  }
});

function getBookmarkNodes(ids) {
  return new Promise((resolve) => {
    if (ids.length === 0) {
      resolve([]);
      return;
    }
    chrome.bookmarks.get(ids, (nodes) => {
      if (chrome.runtime.lastError) resolve([]);
      else resolve(nodes || []);
    });
  });
}

// ---------------------------------------------------------------------------
// Clean up metadata when a bookmark is removed
// ---------------------------------------------------------------------------

chrome.bookmarks.onRemoved.addListener(async (id) => {
  const prefs = await getPreferences();
  if (id in prefs) {
    delete prefs[id];
    await chrome.storage.local.set({ [STORAGE_KEY]: prefs });
  }
});

// ---------------------------------------------------------------------------
// Message handler for custom bookmarks page (open in group, get/set prefs)
// ---------------------------------------------------------------------------

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'openInTabGroup') {
    openBookmarkInNewTabGroup(message.bookmarkId).then(() => sendResponse({ ok: true })).catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }
  if (message.type === 'getPreferences') {
    getPreferences().then(sendResponse);
    return true;
  }
  if (message.type === 'setBookmarkOpenInGroup') {
    setBookmarkOpenInGroup(message.bookmarkId, message.openInGroup).then(() => sendResponse({ ok: true })).catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }
});
