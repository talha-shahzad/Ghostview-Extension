// global sliders removed - using per-site settings only

const siteInput = document.getElementById("siteInput");
const addSiteBtn = document.getElementById("addSiteBtn");
const siteList = document.getElementById("siteList");
const siteOpacitySlider = document.getElementById("siteOpacitySlider");
const siteBlurSlider = document.getElementById("siteBlurSlider");
const siteOpacityValue = document.getElementById("siteOpacityValue");
const siteBlurValue = document.getElementById("siteBlurValue");

// Default display values for add-controls
siteOpacityValue.innerText = "";
siteBlurValue.innerText = "";

// Initialize site controls defaults
siteOpacitySlider.value = 0.1;
siteBlurSlider.value = 20;
siteOpacityValue.innerText = siteOpacitySlider.value;
siteBlurValue.innerText = siteBlurSlider.value + "px";

// Range color helpers and wiring (green -> orange -> red)
function hexToRgb(hex) {
  const v = hex.replace('#','');
  return [parseInt(v.substring(0,2),16), parseInt(v.substring(2,4),16), parseInt(v.substring(4,6),16)];
}
function rgbToHex(r,g,b){
  return '#'+[r,g,b].map(x=>{const s=x.toString(16); return s.length===1? '0'+s: s}).join('');
}
function lerp(a,b,t){ return Math.round(a + (b-a)*t); }
function interpColor(p){
  const green = hexToRgb('#02ad80');
  const orange = hexToRgb('#ff8c00');
  const red = hexToRgb('#ff3b30');
  if (p <= 0.5){
    const t = p/0.5;
    return rgbToHex(lerp(green[0], orange[0], t), lerp(green[1], orange[1], t), lerp(green[2], orange[2], t));
  } else {
    const t = (p-0.5)/0.5;
    return rgbToHex(lerp(orange[0], red[0], t), lerp(orange[1], red[1], t), lerp(orange[2], red[2], t));
  }
}
function setRangeColor(range){
  const min = parseFloat(range.min) || 0;
  const max = parseFloat(range.max) || 1;
  const val = parseFloat(range.value);
  const pct = Math.max(0, Math.min(1, (val - min) / (max - min)));
  const color = interpColor(pct);
  const pct100 = Math.round(pct*100);
  range.style.background = `linear-gradient(90deg, ${color} ${pct100}%, rgba(255,255,255,0.04) ${pct100}%)`;
}

siteOpacitySlider.addEventListener('input', (e) => {
  siteOpacityValue.innerText = e.target.value;
  setRangeColor(e.target);
});
siteBlurSlider.addEventListener('input', (e) => {
  siteBlurValue.innerText = e.target.value + "px";
  setRangeColor(e.target);
});

// init colors for add-controls
setRangeColor(siteOpacitySlider);
setRangeColor(siteBlurSlider);

// Load saved values (opacity, blur, blurSites)
chrome.storage.sync.get(["blurSites"], ({ blurSites }) => {
  blurSites = blurSites ?? [];
  renderSiteList(blurSites);
});

// Helper: render sites list (objects: {site, opacity, blur})
function renderSiteList(sites) {
  siteList.innerHTML = "";
  if (!sites || sites.length === 0) return;
  sites.forEach((entry, idx) => {
    const li = document.createElement('li');
    li.className = 'site-item';

    const header = document.createElement('div');
    header.className = 'site-header';

    const title = document.createElement('div');
    title.className = 'site-title';
    title.textContent = entry.site;

    const summary = document.createElement('div');
    summary.className = 'site-summary';
    summary.textContent = `opacity: ${entry.opacity} \u2022  blur: ${entry.blur}px`;

    header.appendChild(title);
    header.appendChild(summary);

    const panel = document.createElement('div');
    panel.className = 'site-panel';

    // per-site controls
    const row1 = document.createElement('div');
    row1.className = 'row';
    const col1 = document.createElement('div');
    col1.className = 'col';
    const lbl1 = document.createElement('label');
    lbl1.textContent = 'Opacity';
    const r1 = document.createElement('input');
    r1.type = 'range'; r1.min = 0.1; r1.max = 1; r1.step = 0.1; r1.value = entry.opacity;
  const v1 = document.createElement('span'); v1.className = 'value'; v1.textContent = entry.opacity;
  r1.addEventListener('input', (e) => { v1.textContent = e.target.value; });
  setRangeColor(r1);
  r1.addEventListener('input', (e) => setRangeColor(e.target));
    col1.appendChild(lbl1); col1.appendChild(r1); col1.appendChild(v1);

    const row2 = document.createElement('div');
    row2.className = 'row';
    const col2 = document.createElement('div');
    col2.className = 'col';
    const lbl2 = document.createElement('label');
    lbl2.textContent = 'Blur';
    const r2 = document.createElement('input');
    r2.type = 'range'; r2.min = 0; r2.max = 20; r2.step = 1; r2.value = entry.blur;
  const v2 = document.createElement('span'); v2.className = 'value'; v2.textContent = entry.blur + 'px';
  r2.addEventListener('input', (e) => { v2.textContent = e.target.value + 'px'; });
  setRangeColor(r2);
  r2.addEventListener('input', (e) => setRangeColor(e.target));
    col2.appendChild(lbl2); col2.appendChild(r2); col2.appendChild(v2);

    row1.appendChild(col1);
    row2.appendChild(col2);

    const actions = document.createElement('div');
    actions.className = 'actions';
    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Save';
    saveBtn.addEventListener('click', async () => {
      // update entry
      chrome.storage.sync.get(['blurSites'], ({ blurSites }) => {
        blurSites = blurSites ?? [];
        if (!blurSites[idx]) return;
        blurSites[idx].opacity = r1.value;
        blurSites[idx].blur = r2.value;
        chrome.storage.sync.set({ blurSites }, async () => {
          renderSiteList(blurSites);
          // apply to active tab if matches
          let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tab && tab.url && tab.url.includes(entry.site)) {
            chrome.scripting.executeScript({ target: { tabId: tab.id }, args: [r1.value, r2.value], func: (o, b) => {
              document.body.style.opacity = o;
              document.body.style.filter = `blur(${b}px)`;
            }});
          }
        });
      });
    });

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'btn-danger';
    removeBtn.addEventListener('click', async () => {
      chrome.storage.sync.get(['blurSites'], async ({ blurSites }) => {
        blurSites = blurSites ?? [];
        blurSites.splice(idx, 1);
        chrome.storage.sync.set({ blurSites }, async () => {
          renderSiteList(blurSites);
          // update active tab
          let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (!tab) return;
          const match = blurSites.find(e => tab.url && tab.url.includes(e.site));
          if (match) {
            chrome.scripting.executeScript({ target: { tabId: tab.id }, args: [match.opacity, match.blur], func: (o, b) => {
              document.body.style.opacity = o;
              document.body.style.filter = `blur(${b}px)`;
            }});
          } else {
            chrome.storage.sync.get(['opacity','blur'], ({ opacity, blur }) => {
              chrome.scripting.executeScript({ target: { tabId: tab.id }, args: [opacity ?? 1, blur ?? 0], func: (o, b) => {
                document.body.style.opacity = o;
                document.body.style.filter = `blur(${b}px)`;
              }});
            });
          }
        });
      });
    });

    actions.appendChild(saveBtn);
    actions.appendChild(removeBtn);

    panel.appendChild(row1);
    panel.appendChild(row2);
    panel.appendChild(actions);

    // toggle panel on header click
    header.addEventListener('click', () => {
      panel.classList.toggle('active');
    });

    li.appendChild(header);
    li.appendChild(panel);
    siteList.appendChild(li);
  });
}

// Add site with per-site settings
addSiteBtn.addEventListener("click", async () => {
  const val = (siteInput.value || "").trim();
  if (!val) return;
  const siteOpacity = siteOpacitySlider.value;
  const siteBlur = siteBlurSlider.value;
  chrome.storage.sync.get(["blurSites"], async ({ blurSites }) => {
    blurSites = blurSites ?? [];
    // avoid duplicates by site
    if (!blurSites.some(s => s.site === val)) {
      blurSites.push({ site: val, opacity: siteOpacity, blur: siteBlur });
      chrome.storage.sync.set({ blurSites }, async () => {
        renderSiteList(blurSites);
        siteInput.value = "";
        // If active tab matches the newly added site, apply its style immediately
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && tab.url && tab.url.includes(val)) {
          chrome.scripting.executeScript({ target: { tabId: tab.id }, args: [siteOpacity, siteBlur], func: (o, b) => {
            document.body.style.opacity = o;
            document.body.style.filter = `blur(${b}px)`;
          }});
        }
      });
    }
  });
});

// global slider listeners removed (per-site settings only)
