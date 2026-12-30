(async () => {
  const values = await browser.storage.local.get({enabled:true,block:true,smooth:true,delay:400,gap:16});
  const status = document.getElementById('status');
  for (const [key, val] of Object.entries(values)) {
    const input = document.getElementById(key);
    const toggle = typeof val === 'boolean';
    if (toggle) input.checked = val;
    else input.value = val;
    input.onchange = async () => {
      try {
        await browser.storage.local.set({[key]:toggle ? input.checked : Number(input.value)});
        status.textContent = 'Saved';
      } catch { status.textContent = 'Save failed'; }
    };
  }
})();
