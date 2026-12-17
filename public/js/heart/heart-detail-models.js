/* Adds a "Detail models" button to the Heart card. It opens the heart GLB models (patch8.html) over the atlas,
   so closing them returns to the same place on the body. */
(() => {
  const card = document.getElementById('card'), title = document.getElementById('nm');
  if (!card || !title) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'heartmodels';
  button.textContent = 'Detail models';
  card.appendChild(button);
  const sync = () => { button.hidden = title.textContent.trim() !== 'Heart'; };
  new MutationObserver(sync).observe(title, { childList: true, characterData: true, subtree: true });
  sync();

  button.onclick = () => {
    const box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Heart detail models');
    box.style.cssText = 'position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:#0b1118';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '\u2190 Back to heart';
    close.style.cssText = 'align-self:flex-start;margin:8px 8px 0';
    close.onclick = () => box.remove();
    const frame = document.createElement('iframe');
    frame.src = './patch8.html?organ=heart';
    frame.title = 'Heart detail models';
    frame.style.cssText = 'flex:1;border:0;width:100%';
    box.append(close, frame);
    document.body.appendChild(box);
  };
})();
