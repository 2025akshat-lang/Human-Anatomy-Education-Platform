/* Human Atlas - HEART: one heartbeat clock for the 5D views, with heart sounds, live values and a male / female switch.
   Typical resting rates (rounded, educational): male 72 bpm, female 78 bpm; normal adult range 60-100.
   Chamber motion, valve timing, sound timing, pressures and volumes come from HeartModel (heart-model.js).
   The female setting changes the heart rate only.
   The viewer calls HeartBeat.state() for motion and HeartBeat.show() each frame while the live heart is open.
   Sound and controls stop by themselves when those calls stop (view closed, micro view, hidden tab). */
(function(){
'use strict';
var RATE={male:72,female:78};
var sex='male',muted=false,ac=null,out=null,noise=null,panel=null,host=null,seen=0,timer=0,next=null,origin=0;
var now=function(){return performance.now()/1000};
var model=function(){return HeartModel.solve(RATE[sex])};
var phase=function(T){return ((now()-origin)%T+T)%T};

function state(){
 var m=model(),x=HeartModel.at(m,phase(m.T)),ao=x.ao>1,mi=x.mi>1;
 return {a:x.ea,v:Math.max(0,Math.min(1,(m.edv-x.vlv)/m.sv)),av:mi,sl:ao,x:x,
  ph:ao?'Ventricular ejection: semilunar valves open; RV to lungs, LV to aorta':
   mi?(x.ea>.3?'Atrial systole: atria contract and move blood into the ventricles':'Diastole: ventricles fill as the AV valves open'):
   x.ev>.5&&x.plv<x.pao?'Isovolumic contraction: all valves closed, pressure rising':'Isovolumic relaxation: all valves closed, pressure falling'};
}

/* ---------- sound ---------- */
function unlock(){
 if(!window.AtlasModes||!AtlasModes.isLive())return;
 var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 if(!ac){
  ac=new AC();out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
  noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.2),ac.sampleRate);
  var d=noise.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 if(ac.state!=='running')ac.resume();
}
function env(at,len,peak){
 var g=ac.createGain();g.gain.setValueAtTime(.0001,at);
 g.gain.exponentialRampToValueAtTime(peak,at+.012);
 g.gain.exponentialRampToValueAtTime(.0001,at+len);g.connect(out);return g;
}
/* a low thud; the upper partial keeps it audible on small phone speakers */
function thud(at,f,len,peak){
 [[1,1],[2.4,.45]].forEach(function(h){
  var o=ac.createOscillator();o.type='sine';
  o.frequency.setValueAtTime(f*h[0],at);o.frequency.exponentialRampToValueAtTime(f*h[0]*.7,at+len);
  o.connect(env(at,len,peak*h[1]));o.start(at);o.stop(at+len+.02);
 });
 var n=ac.createBufferSource(),lp=ac.createBiquadFilter();n.buffer=noise;lp.type='lowpass';lp.frequency.value=f*4;
 n.connect(lp);lp.connect(env(at,len*.7,peak*.8));n.start(at);n.stop(at+len);
}
/* S1 "lub" when the mitral valve closes, S2 "dub" when the aortic valve closes (model times) */
function schedule(){
 if(!ac||ac.state!=='running'||muted){next=null;return}
 var m=model(),t=now();
 if(!next||next.at<t-.05){
  var k=Math.floor((t-origin)/m.T)*m.T+origin;
  next=[{o:m.s1,f:62,len:.14,g:.55},{o:m.s2,f:82,len:.10,g:.40}].map(function(b){return {b:b,at:k+b.o<t?k+b.o+m.T:k+b.o}}).sort(function(a,b){return a.at-b.at});
  next={at:next[0].at,queue:next};
 }
 while(next.queue[0].at<t+.3){
  var e=next.queue.shift();
  thud(Math.max(ac.currentTime+(e.at-t),ac.currentTime),e.b.f,e.b.len,e.b.g);
  next.queue.push({b:e.b,at:e.at+m.T});next.queue.sort(function(a,b){return a.at-b.at});next.at=next.queue[0].at;
 }
}
function level(v){if(out)out.gain.setTargetAtTime(v,ac.currentTime,.02)}

/* ---------- controls ---------- */
var svg=function(p){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var ICON={male:svg('<circle cx="10" cy="14" r="6"/><path d="M14.5 9.5 20 4M14 4h6v6"/>'),
 female:svg('<circle cx="12" cy="9" r="6"/><path d="M12 15v7M8.5 19h7"/>'),
 on:svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
 off:svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m16 9 6 6M22 9l-6 6"/>')};
function build(dv){
 var st=document.createElement('style');
 st.textContent='#hbp{position:absolute;z-index:7;left:10px;top:calc(env(safe-area-inset-top,0px) + 104px);display:none;width:156px;max-height:60vh;overflow:auto;padding:8px;border-radius:12px;background:rgba(8,16,22,.86);border:1px solid rgba(107,200,194,.45);color:#fff;font:12px/1.3 system-ui,sans-serif}'+
  '#hbp .hbr{display:flex;align-items:baseline;gap:5px}#hbp .hbr b{font-size:26px}#hbp .hbi{color:#ff5a68;font-size:20px;display:inline-block;margin-right:2px}'+
  '#hbp .hbs{display:flex;gap:5px;margin-top:6px}#hbp button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:44px;padding:5px 2px;margin:0;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;font:600 10px system-ui,sans-serif}'+
  '#hbp button.on{background:#c0394a;border-color:#ff8a94}#hbp .hbv{margin-top:4px;font-size:11px}#hbp [data-graph]{display:block;width:100%;min-height:32px;margin-top:6px}#hbp canvas{width:140px;height:100px;margin-top:6px}#hbp small{display:block;margin-top:6px;opacity:.7;font-size:10px}';
 document.head.appendChild(st);
 panel=document.createElement('div');panel.id='hbp';
 panel.innerHTML='<div class="hbr"><span class="hbi">♥</span><b></b><span>beats / min</span></div>'+
  '<div class="hbs"><button type="button" data-sex="male">'+ICON.male+'Male</button><button type="button" data-sex="female">'+ICON.female+'Female</button><button type="button" data-snd></button></div>'+
  '<div class="hbv"></div><button type="button" data-graph aria-expanded="false">Show PV graph</button>'+
  '<canvas width="280" height="200" role="img" aria-label="Left ventricle pressure-volume loop" hidden></canvas>'+
  '<small>Educational model, not for diagnosis. Female changes heart rate only.</small>';
 panel.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;e.stopPropagation();
  if(b.dataset.sex)setSex(b.dataset.sex);
  else if(b.hasAttribute('data-graph')){
   var c=panel.querySelector('canvas');c.hidden=!c.hidden;b.textContent=c.hidden?'Show PV graph':'Hide PV graph';b.setAttribute('aria-expanded',!c.hidden);
  }else{muted=!muted;unlock();render()}
 });
 dv.appendChild(panel);
}
function render(){
 if(!panel)return;
 var m=model(),r=Math.round;
 panel.querySelector('b').textContent=RATE[sex];
 panel.querySelector('.hbv').innerHTML='BP '+r(m.sys)+'/'+r(m.dia)+' mmHg<br>Stroke '+r(m.sv)+' mL \u00b7 '+m.co.toFixed(1)+' L/min';
 panel.querySelectorAll('[data-sex]').forEach(function(b){var on=b.dataset.sex===sex;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 var s=panel.querySelector('[data-snd]');
 s.innerHTML=(muted?ICON.off:ICON.on)+(muted?'Muted':'Sound');s.setAttribute('aria-label',muted?'Turn heart sound on':'Mute heart sound');
}
/* left ventricle pressure-volume loop with a dot at the present moment */
function graph(){
 var c=panel.querySelector('canvas');if(c.hidden)return;
 var g=c.getContext('2d'),m=model(),x=HeartModel.at(m,phase(m.T));
 var X=function(v){return 30+(v-20)/(150-20)*242},Y=function(p){return 172-p/150*160};
 g.clearRect(0,0,280,200);g.strokeStyle='#9aa0ac';g.lineWidth=2;g.beginPath();g.moveTo(30,8);g.lineTo(30,172);g.lineTo(276,172);g.stroke();
 g.fillStyle='#cfd6dd';g.font='18px system-ui,sans-serif';g.fillText('LV volume (mL)',84,195);
 g.save();g.translate(20,150);g.rotate(-Math.PI/2);g.fillText('Pressure (mmHg)',0,0);g.restore();
 g.strokeStyle='#ff8a94';g.lineWidth=3;g.beginPath();
 for(var i=0;i<m.s.length;i+=8)g[i?'lineTo':'moveTo'](X(m.s[i].vlv),Y(m.s[i].plv));
 g.closePath();g.stroke();
 g.fillStyle='#ffe36a';g.beginPath();g.arc(X(x.vlv),Y(x.plv),7,0,7);g.fill();
}
function setSex(v){
 if(!RATE[v]||v===sex)return;
 sex=v;origin=now();next=null;
 if(ac){level(0);out.disconnect();out=ac.createGain();out.gain.value=host&&!muted?1:0;out.connect(ac.destination)}
 render();
}
function stop(){
 clearInterval(timer);timer=0;next=null;host=null;level(0);
 if(panel)panel.style.display='none';
}
function tick(){
 if(now()-seen>.8||!host.classList.contains('open')){stop();return}
 schedule();level(muted?0:1);graph();
 var i=panel.querySelector('.hbi');i.style.transform='scale('+(1+.35*state().v)+')';
}
/* called by the viewer on every frame of the live heart view */
function show(dv){
 seen=now();
 if(!panel)build(dv);
 if(!host){host=dv;panel.style.display='block';render()}
 if(!timer)timer=setInterval(tick,25);
}

['pointerup','touchend','click'].forEach(function(n){addEventListener(n,unlock,true)});
/* follow the Model set chosen in the page header */
addEventListener('message',function(e){
 if(e.origin!==location.origin||!e.data||e.data.type!=='human-atlas:set-sex')return;
 setSex(e.data.sex==='female'||e.data.sex==='pregnancy'?'female':'male');
});

window.HeartBeat={state:state,show:show,setSex:setSex,bpm:function(){return RATE[sex]}};
})();
