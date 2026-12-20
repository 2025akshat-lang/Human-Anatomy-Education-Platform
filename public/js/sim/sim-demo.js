(() => {
  if (!window.AtlasSim) return;
  let raf = 0, cv = null, ctx = null, t0 = 0;

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (cv) { cv.remove(); cv = null; ctx = null; }
  };

  const start = () => {
    stop();
    cv = document.createElement('canvas');
    cv.width = 180; cv.height = 180;
    cv.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:45;' +
      'background:rgba(8,18,26,.9);border:1px solid #1d3b4d;border-radius:12px;pointer-events:none';
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
    t0 = performance.now();

    const draw = (t) => {
      const s = (t - t0) / 1000;
      const a = Math.sin(s * 1.6) * 0.6;
      ctx.clearRect(0, 0, 180, 180);
      ctx.strokeStyle = '#7fe0f0'; ctx.lineWidth = 2;
      const x = 90 + Math.sin(a) * 60, y = 20 + Math.cos(a) * 60;
      ctx.beginPath(); ctx.moveTo(90, 20); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#ff8a80';
      ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#9fb3c8'; ctx.font = '600 10px system-ui';
      ctx.fillText('5D demo', 62, 170);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  };

  window.AtlasSim.register('demo', { start, stop });
})();
