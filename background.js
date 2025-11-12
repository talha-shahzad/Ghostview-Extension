chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "toggle-opacity") {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        document.body.style.opacity =
          document.body.style.opacity === "0.5" ? "1" : "0.5";
      }
    });
  }
});

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg === "checkUrl") {
    // check sender tab url against stored blurSites and apply per-site settings
    chrome.storage.sync.get(["blurSites"], ({ blurSites }) => {
      blurSites = blurSites ?? [];
      const url = sender.tab?.url || "";
      const match = blurSites.find(entry => entry && url.includes(entry.site));
      if (match && sender.tab?.id) {
        const o = match.opacity ?? 0.1;
        const b = match.blur ?? 20;
        chrome.scripting.executeScript({
          target: { tabId: sender.tab.id },
          args: [o, b],
          func: (opacity, blur) => {
            document.body.style.opacity = opacity;
            document.body.style.filter = `blur(${blur}px)`;
          }
        });
      }
    });
  }
});
