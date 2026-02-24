# Tab Group Bookmarks

Chrome extension (Manifest V3) that lets you mark bookmarks to **open in a new tab group**. Designated bookmarks show a visual indicator and open in a named tab group when you click them.

## Features

- **Mark bookmarks** – Toggle “Open in new tab group” when editing a bookmark (custom bookmarks page or right‑click context menu).
- **Visual indicator** – Tab + “+” icon next to bookmarks that open in a group (on the custom bookmarks page).
- **One-click open** – Clicking a designated bookmark opens its URL in a new tab, creates a new tab group (unnamed), and puts the tab in that group.
- **Context menu** – Not available: Chrome’s context menu API does not support a “bookmark” context. Use the custom bookmarks page to open and toggle.

## Installation (developer mode)

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this project folder.

After loading, **chrome://bookmarks** is replaced by the extension’s custom bookmarks page (see [Limitations](#limitations)).

## Packaging

To build a zip for distribution or the Chrome Web Store:

```powershell
.\package.ps1
```

This creates **TabGroupBookmarks.zip** in the project folder (manifest, background, and bookmarks page files only). Load the zip via **Load unpacked** on a machine by unzipping first, or use the zip when uploading to the Chrome Web Store.

## Usage

### Custom bookmarks page (chrome://bookmarks)

- **Click** a designated bookmark → opens in a new tab group.
- **Click** a non‑designated bookmark → opens in a new tab (normal).
- **Edit** (Edit button) → change name, URL, and “Open in new tab group” checkbox; Save persists the setting.

### Bookmarks bar

Chrome does not allow extensions to add context menu items when right‑clicking a bookmark in the bar. Use **chrome://bookmarks** (the custom bookmarks page) to mark bookmarks and open them in a tab group.

## Permissions

- `bookmarks` – read and update bookmarks.
- `tabs` – create tabs.
- `tabGroups` – create and name tab groups.
- `storage` – store which bookmarks are designated (local only).

No host permissions; no network use.

## PRD alignment and limitations

- **Bookmark edit indicator** – Implemented on the **custom bookmarks page** (checkbox “Open in new tab group” in the edit panel). Chrome does not allow extensions to inject into the native bookmark edit dialog or into `chrome://` pages, so the extension uses a **custom bookmarks page** (via `chrome_url_overrides.bookmarks`) for editing and opening.
- **Bookmark bar visual indicator** – Not possible: the bookmarks bar is browser UI; extensions cannot inject into it. Indicators appear only on the custom bookmarks page. Chrome also does not support a “bookmark” context for context menus, so the bar cannot get a custom menu.
- **Open in new tab group** – Implemented: create tab → create group → assign tab (groups are left unnamed). Uses `chrome.tabs.create`, `chrome.tabs.group`.

## Storage

- `chrome.storage.local` key `tabGroupBookmarks`:
  - `{ [bookmarkId]: { openInGroup: true } }`
- When a bookmark is deleted, its entry is removed automatically.

## Version

**v1.0** – Edit toggle, custom bookmarks page with indicator, auto tab group on open.

## License

Use and modify as you like.
