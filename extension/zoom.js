(() => {
  'use strict';
  const chat = location.hostname === 'chatgpt.com' || location.hostname === 'chat.openai.com';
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
    active.animation.cancel();
    active = null;
  }

  // Use the same transform function list throughout so Firefox can interpolate
  // on the compositor. Progress is already eased if Escape interrupts zoom-in.
  function frame(view, progress) {
    const x = view.dx * progress, y = view.dy * progress;
    const scale = 1 + (view.scale - 1) * progress;
    return {...view.backing, transformOrigin:'0px 0px',
      transform:'translate('+x+'px,'+y+'px) scale('+scale+')'};
  }

  function restore() {
    const view = active;
    if (!view) return;
    if (view.returning || !opts.smooth || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return reset();
    const progress = view.animation.effect.getComputedTiming().progress;
    if (!progress || progress < 0.01) return reset();
    // Reversing an ease-out would spend the first frames barely moving.
    // Start from the visible transform without measuring the document again.
    const previous = view.animation;
    view.returning = true;
    view.animation = view.scene.animate([frame(view,progress),frame(view,0)], {
      duration: 145 * Math.sqrt(progress), fill:'both', easing:'cubic-bezier(.2,.52,.35,1)'
    });
    previous.cancel();
    view.animation.onfinish = () => { if (active === view) reset(); };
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
    // A whole conversation can contain thousands of descendants. On ChatGPT
    // use only the visible hit stack instead of searching unrelated messages.
    if (!chat) for (const el of hits.slice(0,6)) {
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

  // Scale a bounded conversation viewport, never the full message history.
  // Keep the zoom inside that pane so an ancestor's clipping won't cut it off.
  function chatPane(target,w,h) {
    const main = target.closest('main,[role="main"],#thread');
    if (!main || target.closest('nav,aside,[role="dialog"],[aria-modal="true"]')) return null;
    for (let el=target.parentElement; el && el!==document.body; el=el.parentElement) {
      const css = getComputedStyle(el);
      if (css.position === 'fixed') return null;
      if (css.transform !== 'none' || !['auto','scroll','hidden','clip'].includes(css.overflowY)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < w*.5 || rect.height < h*.6 || rect.width > w+2 || rect.height > h+2 ||
          rect.left < -1 || rect.top < -1 || rect.right > w+1 || rect.bottom > h+1) continue;
      return {el,rect};
    }
    return null;
  }

  function fit(e) {
    const target = pick(e.clientX,e.clientY,e.composedPath());
    if (!target) return;
    const html = document.documentElement;
    const w = html.clientWidth, h = html.clientHeight;
    const box = target.getBoundingClientRect();
    const pad = opts.gap;
    let pane = chat && chatPane(target,w,h);
    // In a narrow split view the text may already fill the chat column.
    // Retain full-window zoom when the pane alone offers little enlargement.
    if (pane && (pane.rect.width-2*pad < box.width*1.08 ||
                 pane.rect.height-2*pad < box.height*1.08)) pane = null;
    const area = pane ? pane.rect : {left:0,top:0,width:w,height:h};
    const scale = Math.min(6,(area.width-2*pad)/box.width,(area.height-2*pad)/box.height);
    if (!(scale > 1.01)) return;
    // Transform the existing scene, preserving video identity, player controls and playback.
    let scene = pane ? pane.el : html;
    for (let p=target; !pane && p && p!==html; p=p.parentElement) {
      if (getComputedStyle(p).position==='fixed') { scene=p; break; }
    }
    const origin = pane ? pane.rect : scene.getBoundingClientRect();
    const dx = area.left+area.width/2-origin.left-scale*(box.left+box.width/2-origin.left);
    const dy = area.top+area.height/2-origin.top-scale*(box.top+box.height/2-origin.top);
    const duration = opts.smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 165 : 1;
    // Keep the backing in the same animation so cancelling restores all original CSS.
    const backing = {};
    if (!pane && scene !== html) {
      const color = panelColor(scene,target);
      backing.backgroundColor = color;
      backing.boxShadow = '0 0 0 150vmax ' + color;
      backing.zIndex = '2147483646';
    }
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    const view = {scene, dx, dy, scale, backing, returning:false};
    view.animation = scene.animate([frame(view,0),frame(view,1)], {
      duration, fill:'both', easing:'cubic-bezier(.22,.55,.35,1)'
    });
    active = view;
  }

  // Ctrl explicitly hands middle-click to Firefox. No clipboard access needed.
  function middle(e) {
    return opts.enabled && e.isTrusted && e.button === 1 && !e.ctrlKey;
  }

  function allowLink(path) {
    return !opts.block && path.some(el => el.matches?.('a[href],area[href]'));
  }

  // Firefox may send paste to a focused editor even when the click lands
  // elsewhere. Cancel the default action across the page, not just on links.
  window.addEventListener('auxclick', e => {
    if (middle(e) && !allowLink(e.composedPath())) e.preventDefault();
  }, {capture:true, passive:false});

  window.addEventListener('mousedown', e => {
    if (!middle(e)) { last=null; return; }
    const path = e.composedPath();
    // Suppress autoscroll before skipping text fields as zoom targets.
    if (!allowLink(path)) e.preventDefault();
    if (e.shiftKey || e.altKey || e.metaKey ||
        (!active && path.some(el => el.isContentEditable || el.matches?.('input,textarea,select,[role="textbox"]')))) {
      last=null;
      return;
    }
    const x=e.clientX, y=e.clientY, t=performance.now();
    if (last && t-last.t<=opts.delay && Math.hypot(x-last.x,y-last.y)<=32) {
      last=null;
      if (active) restore(); else fit(e);
    } else last={x,y,t};
  }, {capture:true, passive:false});

  window.addEventListener('keydown', e => {
    if (!e.isTrusted || e.key !== 'Escape') return;
    last=null;
    if (active) {
      e.preventDefault();
      e.stopPropagation();
      restore();
    }
  }, true);
  // A video's intrinsic resolution can change on its own. Its resize event
  // reaches capturing listeners on window, but the viewport hasn't changed.
  // Ignore those events and script-generated player layout notifications.
  let viewportWidth = 0, viewportHeight = 0;
  window.addEventListener('resize', event => {
    if (!active || !event.isTrusted || event.target !== window) return;
    if (innerWidth === viewportWidth && innerHeight === viewportHeight) return;
    last = null;
    reset();
  });
  for (const type of ['pagehide','pageshow','popstate','fullscreenchange']) {
    window.addEventListener(type, event => {
      if (!event.isTrusted) return;
      last = null;
      reset();
    }, true);
  }
})();
