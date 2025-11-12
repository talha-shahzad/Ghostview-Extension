chrome.storage.sync.get(["opacity", "blur", "blurSites"], ({ opacity, blur, blurSites }) => {
  const hostname = window.location.hostname;
  blurSites = blurSites ?? [];

  // If hostname matches any user-specified entry, apply that entry's settings
  const match = blurSites.find(entry => entry && hostname.includes(entry.site));
  if (match) {
    const o = match.opacity ?? 0.1;
    const b = match.blur ?? 20;
    document.body.style.opacity = o;
    document.body.style.filter = `blur(${b}px)`;
    return;
  }

  // Otherwise apply saved/global values
  if (opacity) document.body.style.opacity = opacity;
  if (blur) document.body.style.filter = `blur(${blur}px)`;
});
