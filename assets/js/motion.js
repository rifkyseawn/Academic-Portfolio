(() => {
  const button = document.getElementById('chat-launch');
  const panel = document.getElementById('portfolio-chat');
  const clamp = (value,min,max) => Math.max(min,Math.min(value,max));
  let position = null;
  let gesture = null;
  let suppressClick = false;
  function bounds() {
    const view = window.visualViewport;
    const left = view?.offsetLeft || 0;
    const top = view?.offsetTop || 0;
    return {left:left+8, top:top+8, right:left+(view?.width || innerWidth)-8, bottom:top+(view?.height || innerHeight)-8};
  }
  function placePanel() {
    if (panel.hidden) return;
    const rect = button.getBoundingClientRect();
    const box = bounds();
    // Prefer opening above the character, then below it. Clamp both axes for small keyboards.
    panel.style.maxHeight = Math.max(1, Math.min(530,box.bottom-box.top))+'px';
    const h = panel.offsetHeight;
    const top = rect.top-8-h >= box.top ? rect.top-8-h : rect.bottom+8;
    panel.style.left = clamp(rect.right-panel.offsetWidth,box.left,box.right-panel.offsetWidth)+'px';
    panel.style.top = clamp(top,box.top,box.bottom-h)+'px';
  }
  function place(x,y) {
    const box = bounds();
    position = {x:clamp(x,box.left,box.right-button.offsetWidth), y:clamp(y,box.top,box.bottom-button.offsetHeight)};
    button.style.left = position.x+'px';
    button.style.top = position.y+'px';
    button.classList.add('placed');
    placePanel();
  }
  button.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    const rect = button.getBoundingClientRect();
    gesture = {id:e.pointerId, startX:e.clientX,startY:e.clientY,left:rect.left,top:rect.top,drag:false};
    suppressClick = false;
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener('pointermove', e => {
    if (gesture?.id !== e.pointerId) return;
    const dx = e.clientX-gesture.startX, dy = e.clientY-gesture.startY;
    if (!gesture.drag && Math.hypot(dx,dy) < 6) return;
    gesture.drag = true;
    button.classList.add('flying');
    place(gesture.left+dx,gesture.top+dy);
  });
  function finish(e) {
    if (gesture?.id !== e.pointerId) return;
    suppressClick = gesture.drag;
    gesture = null;
    button.classList.remove('flying');
  }
  button.addEventListener('pointerup',finish);
  button.addEventListener('pointercancel',finish);
  button.addEventListener('lostpointercapture',finish);
  button.addEventListener('click',e => {
    if (suppressClick && e.detail !== 0) { e.stopImmediatePropagation(); e.preventDefault(); }
    suppressClick = false;
  },true);
  button.addEventListener('keydown',e => {
    const delta = {ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
    if (!delta) return;
    e.preventDefault();
    const rect = button.getBoundingClientRect();
    place(rect.left+delta[0],rect.top+delta[1]);
  });
  function layout() {
    if (position) place(position.x,position.y);
    else placePanel();
  }
  new ResizeObserver(placePanel).observe(panel);
  new MutationObserver(placePanel).observe(panel,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('scroll',layout);
  function hint() {
    button.title = ({id:'Klik untuk chat · Geser atau gunakan tombol panah untuk memindahkan',ja:'クリックで会話、ドラッグまたは矢印キーで移動'}[document.documentElement.lang] || 'Click to chat · Drag or use arrow keys to move');
    button.setAttribute('aria-label',button.title);
  }
  new MutationObserver(hint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  hint();
})();
