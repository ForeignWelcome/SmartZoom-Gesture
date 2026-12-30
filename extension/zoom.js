(() => {
  'use strict';
  const opts = {enabled:true, block:true, smooth:true, delay:400, gap:16};
  browser.storage.local.get(opts).then(values => Object.assign(opts, values));
  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const key of Object.keys(opts))
      if (changes[key]) opts[key] = changes[key].newValue;
    last = null;
    if (!opts.enabled) reset();
  });

  let last = null, active = null;
  function reset() {
    if (!active) return;
    active.cancel();
    active = null;
  }

  function restore() {
    if (!active) return;
    const anim = active;
    if (anim.playbackRate < 0 || !opts.smooth) return reset();
    anim.onfinish = () => { if (active === anim) reset(); };
    anim.reverse();
  }

  // Hit-test only on a completed double tap. Player controls often cover the video.
  function pick(x,y,path) {
    const hits = document.elementsFromPoint(x,y);
    // Prefer the actual navigation row over the recommendation grid underneath.
    const nav = path.find(el => el.matches?.('nav,aside,[role="navigation"],ytd-guide-renderer,ytd-mini-guide-renderer,ytd-guide-entry-renderer,tp-yt-app-drawer'));
    if (nav) {
      const row = path.find(el => el.matches?.('a[href],[role="link"],ytd-guide-entry-renderer,ytd-mini-guide-entry-renderer,li'));
      if (row && row.getBoundingClientRect().width > 0) return row;
    }
    const media = 'video,img,canvas,svg';
    const direct = path.find(el => el.matches?.('video,img,canvas'));
    if (direct) return direct;
    const contains = el => {
      const r = el.getBoundingClientRect();
      return r.width >= 40 && r.height >= 28 &&
        x >= r.left && y >= r.top && x <= r.right && y <= r.bottom;
    };
    // Some players put a transparent click catcher or SVG over the stream.
    const playing = hits.find(el => el.localName === 'video' && contains(el));
    if (playing) return playing;
    const hit = hits.find(el => el.matches(media) && contains(el));
    if (hit && hit.localName !== 'svg') return hit;
    for (const el of hits.slice(0,6)) {
      if (el === document.body || el === document.documentElement) break;
      const video = el.querySelector('video');
      if (video && contains(video)) return video;
    }
    return hit || hits.find(el => !el.matches('html,body') && contains(el) &&
      getComputedStyle(el).display !== 'inline');
  }

  function panelColor(scene,target) {
    const theme = getComputedStyle(scene).getPropertyValue('--yt-spec-base-background').trim();
    if (/^#[a-f0-9]{6}$/i.test(theme) || /^rgb\([\d,.% ]+\)$/.test(theme)) return theme;
    for (let el=scene; el; el=el.parentElement) {
      const color = getComputedStyle(el).backgroundColor;
      if (color.startsWith('rgb(')) return color;
    }
    const rgb = getComputedStyle(target).color.match(/\d+/g);
    return rgb && (+rgb[0]+2*rgb[1]+ +rgb[2])>510 ? '#121212' : '#ffffff';
  }

  function fit(e) {
    const target = pick(e.clientX,e.clientY,e.composedPath());
    if (!target) return;
    const html = document.documentElement;
    const w = html.clientWidth, h = html.clientHeight;
    const box = target.getBoundingClientRect();
    const pad = opts.gap;
    const scale = Math.min(6,(w-2*pad)/box.width,(h-2*pad)/box.height);
    if (!(scale > 1.01)) return;
    // Transform the existing scene, preserving video identity, player controls and playback.
    let scene = html;
    for (let p=target; p && p!==html; p=p.parentElement) {
      if (getComputedStyle(p).position==='fixed') { scene=p; break; }
    }
    const origin = scene.getBoundingClientRect();
    const dx = w/2-origin.left-scale*(box.left+box.width/2-origin.left);
    const dy = h/2-origin.top-scale*(box.top+box.height/2-origin.top);
    const duration = opts.smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 1;
    // Keep the backing in the same animation so cancelling restores all original CSS.
    const backing = {};
    if (scene !== html) {
      const color = panelColor(scene,target);
      backing.backgroundColor = color;
      backing.boxShadow = '0 0 0 150vmax ' + color;
      backing.zIndex = '2147483646';
    }
    active = scene.animate([
      {...backing, transformOrigin:'0px 0px', transform:'translate(0px,0px) scale(1)'},
      {...backing, transformOrigin:'0px 0px', transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'}
    ], {duration, fill:'both', easing:'ease-out'});
  }

  function middle(e) {
    return opts.enabled && e.isTrusted && e.button === 1 &&
      !e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey;
  }

  window.addEventListener('auxclick', e => {
    if (middle(e) && opts.block && e.composedPath().some(el => el.matches?.('a[href],area[href]')))
      e.preventDefault();
  }, {capture:true, passive:false});

  // Firefox starts autoscroll on mousedown and can then swallow auxclick.
  // Count individual presses without relying on the browser's click count.
  window.addEventListener('mousedown', e => {
    if (!middle(e)) { last=null; return; }
    const path = e.composedPath();
    if (!active && path.some(el => el.isContentEditable || el.matches?.('input,textarea,select,[role="textbox"]'))) {
      last=null;
      return;
    }
    if (opts.block || !path.some(el => el.matches?.('a[href],area[href]'))) e.preventDefault();
    const x=e.clientX, y=e.clientY, t=performance.now();
    if (last && t-last.t<=opts.delay && Math.hypot(x-last.x,y-last.y)<=32) {
      last=null;
      if (active) restore(); else fit(e);
    } else last={x,y,t};
  }, {capture:true, passive:false});

  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    last=null;
    if (active) {
      e.preventDefault();
      e.stopPropagation();
      restore();
    }
  }, true);
  for (const type of ['resize','pagehide','pageshow','popstate','fullscreenchange'])
    window.addEventListener(type, () => { last=null; reset(); },true);
})();
