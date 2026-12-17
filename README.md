<div align="center">

<img src="icons/icon192.png" alt="GhostView icon" width="96" />

# GhostView

**Opacity & Blur Controller**

A Chrome extension that fades and blurs the websites you choose, with separate opacity and blur settings for each site.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)

</div>

## Features

- Keep a list of sites (for example `youtube.com`) that should be dimmed and blurred.
- Set each site's own **opacity** (0.1 to 1) and **blur** (0 to 20 px). New sites start at opacity 0.1 and blur 20 px.
- Changes apply right away to the current tab if it matches, and again on every page load of that site.
- Click a site in the list to edit its sliders, then **Save**, or **Remove** it to clear the effect.
- Settings are saved with `chrome.storage.sync`, so they follow your Chrome profile.

## Installation

The extension is not on the Chrome Web Store. Load it unpacked:

```bash
git clone https://github.com/talha-shahzad/Ghostview-Extension.git
```

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `Ghostview-Extension` folder.
4. Pin the extension from the toolbar puzzle icon if you want quick access.

## Usage

1. Click the extension icon to open the **Page Effects** popup.
2. Type a domain such as `youtube.com` under **Sites to blur**.
3. Set **Site opacity** and **Site blur**, then click **Add**.
4. To change a site later, click its name in the list, move the sliders and click **Save**.

A page matches when its hostname contains the text you entered, so enter just the domain (`youtube.com`), not a full URL.

## Permissions

| Permission | Why it is needed |
| --- | --- |
| `storage` | Saves your site list and each site's opacity and blur. |
| `scripting` | Applies the style to the open tab as soon as you add, save or remove a site. |
| `activeTab` | Lets the popup read the current tab's URL and change that tab after you click the extension. |
| Content script on `<all_urls>` | Runs `content.js` on each page load to check the hostname against your list and apply the matching settings. |

## How it works

The effect is set directly on the page body: `document.body.style.opacity` and `document.body.style.filter = blur(Npx)`.

```
manifest.json   Manifest V3 config: popup, permissions, content script
popup.html/js   popup UI and per-site list management
content.js      applies the saved settings when a page loads
background.js   not registered in manifest.json, so Chrome does not load it
icons/          extension icons
```

## Credits

The icon is from [Twemoji](https://github.com/twitter/twemoji) by Twitter, Inc and other contributors, licensed under [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/).
