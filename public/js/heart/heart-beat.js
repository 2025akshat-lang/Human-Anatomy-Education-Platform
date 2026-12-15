/* Human Atlas - HEART: one heartbeat clock for the 5D views, with heart sounds, live values and a male / female switch.
   Typical resting rates (rounded, educational): male 72 bpm, female 78 bpm; normal adult range 60-100.
   Chamber motion, valve timing, sound timing, pressures and volumes come from HeartModel (heart-model.js).
   The female setting changes the heart rate only.
   The viewer calls HeartBeat.state() for motion and HeartBeat.show() each frame while the live heart is open.
   Sound and controls stop by themselves when those calls stop (view closed, micro view, hidden tab). */
(function(){
'use strict';
var RATE={male:72,female:78};
var rhythm='normal',ecgOn=true,sheetOn=false,strip=null,sheet=null,sex='male',muted=false,ac=null,out=null,noise=null,panel=null,host=null,seen=0,timer=0,next=null,origin=0;
var now=function(){return performance.now()/1000};
var model=function(){return HeartModel.rhythm(rhythm,RATE[sex])};
var RHYTHMS={normal:['Normal sinus rhythm','Regular beats started by the SA node.'],
 brady:['Sinus bradycardia','Normal pathway, but slower than 60 beats a minute.'],
 tachy:['Sinus tachycardia','Normal pathway, but faster than 100: less time to fill.'],
 af:['Atrial fibrillation','Atria quiver (no P waves); ventricles beat irregularly.'],
 pvc:['Premature ventricular beat','An early wide beat with less filling, then a pause.'],
 block:['Complete heart block','No signal crosses the AV node: atria and ventricles beat separately.'],
 vf:['Ventricular fibrillation','Cardiac arrest: ventricles quiver and pump almost nothing. Emergency.']};
var phase=function(T){return ((now()-origin)%T+T)%T};

function state(){
 var m=model(),x=HeartModel.at(m,phase(m.T)),ao=x.ao>1,mi=x.mi>1;
 return {a:x.ea,v:rhythm==='vf'?.12*Math.abs(Math.sin(now()*31)):Math.max(0,Math.min(1,(m.edv-x.vlv)/Math.max(m.edv-m.esv,30))),av:mi,sl:ao,x:x,
  ph:rhythm==='vf'?'Ventricular fibrillation: quivering, no effective pumping':ao?'Ventricular ejection: semilunar valves open; RV to lungs, LV to aorta':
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
/* S1 "lub" and S2 "dub" at the model's event times for the current rhythm */
function schedule(){
 if(!ac||ac.state!=='running'||muted){next=null;return}
 var m=model(),t=now(),until=t+.3;
 if(next===null||next<t-.05)next=t;
 var base=Math.floor((next-origin)/m.T)*m.T+origin;
 [base,base+m.T].forEach(function(k){m.snd.forEach(function(e){
  var at=k+e.t;
  if(at>next&&at<=until)thud(Math.max(ac.currentTime+(at-t),ac.currentTime),e.s===1?62:82,e.s===1?.14:.10,e.s===1?.55:.40);
 })});
 next=until;
}
function level(v){if(out)out.gain.setTargetAtTime(v,ac.currentTime,.02)}

/* ---------- ECG and conduction ---------- */
/* Drawn waveforms (not solved from cells), placed at the P and R events of the current rhythm. */
var bump=function(d,s){return Math.exp(-.5*d*d/s/s)};
function wave(tc,m,w){
 var T=m.T,v=0;
 for(var k=-1;k<=1;k++){
  m.p.forEach(function(p){var d=tc-p.t-k*T;if(Math.abs(d)<.1)v+=w[0]*bump(d,.022)});
  m.q.forEach(function(q){
   var d=tc-q.R-k*T;if(Math.abs(d)>.6)return;
   if(q.wide){var h=1.3*(w[2]+w[3]);v+=h*bump(d,.035)-.35*h*bump(d-.26,.06)}
   else v+=w[1]*bump(d+.018,.008)+w[2]*bump(d,.01)+w[3]*bump(d-.02,.01)+w[4]*bump(d-.25,.04);
  });
 }
 var u=2*Math.PI*tc/T;
 if(m.name==='af')v+=(w[0]<0?-1:1)*(.045*Math.sin(43*u)+.03*Math.sin(61*u+1));
 if(m.name==='vf')v=(.6+.3*Math.abs(w[2]))*(.4*Math.sin(17*u)+.25*Math.sin(23*u+w[2]*3)+.15*Math.sin(31*u+2));
 return v;
}
var PATH=['SA node','Atria','AV node','His-Purkinje','Ventricles'];
/* which parts of the conduction path are active tc seconds into the loop */
function active(tc,m){
 var on=[false,false,false,false,false],near=function(at){return ((tc-at+m.T/2)%m.T+m.T)%m.T-m.T/2};
 m.p.forEach(function(p){
  var d=near(p.t);
  if(d>=-.03&&d<0)on[0]=true;
  if(d>=0&&d<.05)on[1]=true;
  if(d>=.05&&d<.12)on[2]=true;
  if(p.cond&&d>=.12&&d<.15)on[3]=true;
 });
 m.q.forEach(function(q){var d=near(q.R);if(d>=-.01&&d<.06)on[4]=true});
 return on;
}
function trace(){
 if(!strip||strip.hidden)return;
 var m=model(),c=strip.querySelector('canvas'),g=c.getContext('2d'),W=c.width,H=c.height,t=now(),SPAN=3;
 g.clearRect(0,0,W,H);g.strokeStyle='#5be38a';g.lineWidth=3;g.lineJoin='round';g.beginPath();
 for(var x=0;x<=W;x+=2){
  var u=((t-SPAN*(1-x/W)-origin)%m.T+m.T)%m.T,y=H*.62-wave(u,m,WAVES.II)*H*.48;
  g[x?'lineTo':'moveTo'](x,y);
 }
 g.stroke();
 var on=active(phase(m.T),m);
 strip.querySelectorAll('[data-step]').forEach(function(e,i){e.classList.toggle('on',on[i])});
}

/* ---------- 12-lead ECG ---------- */
/* Typical normal adult shapes in mV [P, Q, R, S, T]: drawn for study, not solved from the model.
   III and the augmented leads are derived from I and II (Einthoven and Goldberger). */
var WAVES={I:[.1,-.05,.7,-.1,.2],II:[.15,-.08,1,-.2,.3],V1:[.08,0,.25,-.9,-.1],V2:[.1,0,.5,-1.2,.35],V3:[.1,0,.9,-.9,.4],
 V4:[.1,-.05,1.4,-.45,.4],V5:[.1,-.07,1.3,-.2,.35],V6:[.1,-.08,1,-.1,.28]};
var pair=function(f){return WAVES.I.map(function(a,i){return f(a,WAVES.II[i])})};
WAVES.III=pair(function(a,b){return b-a});WAVES.aVR=pair(function(a,b){return -(a+b)/2});
WAVES.aVL=pair(function(a,b){return a-b/2});WAVES.aVF=pair(function(a,b){return b-a/2});
/* drawn row by row: limb leads on the left, chest leads on the right */
var LEADS=['I','V1','II','V2','III','V3','aVR','V4','aVL','V5','aVF','V6'];
function twelve(){
 if(!sheet||sheet.hidden)return;
 var m=model(),g=sheet.querySelector('canvas').getContext('2d'),t=now(),SPAN=2,CW=360,CH=116;
 g.clearRect(0,0,720,696);g.lineJoin='round';g.font='600 22px system-ui,sans-serif';
 LEADS.forEach(function(name,n){
  var x0=n%2*CW,y0=Math.floor(n/2)*CH,base=y0+CH*.56;
  g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1;g.strokeRect(x0+.5,y0+.5,CW-1,CH-1);
  g.fillStyle='#cfd6dd';g.fillText(name,x0+8,y0+24);
  g.strokeStyle='#5be38a';g.lineWidth=2.5;g.beginPath();
  for(var x=0;x<=CW-8;x+=1.5){
   var u=((t-SPAN*(1-x/(CW-8))-origin)%m.T+m.T)%m.T;
   g[x?'lineTo':'moveTo'](x0+4+x,base-wave(u,m,WAVES[name])*34);
  }
  g.stroke();
 });
}
function setSheet(open){
 sheetOn=open;sheet.hidden=!open;
 var b=panel.querySelector('[data-twelve]');b.classList.toggle('on',open);b.setAttribute('aria-pressed',open);
}

/* ---------- controls ---------- */
var svg=function(p){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var ICON={male:svg('<circle cx="10" cy="14" r="6"/><path d="M14.5 9.5 20 4M14 4h6v6"/>'),
 female:svg('<circle cx="12" cy="9" r="6"/><path d="M12 15v7M8.5 19h7"/>'),
 on:svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
 off:svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m16 9 6 6M22 9l-6 6"/>')};
function build(dv){
 var st=document.createElement('style');
 st.textContent='.hb-open .tx-btn{left:176px!important}#hbp{position:absolute;z-index:7;left:10px;top:calc(env(safe-area-inset-top,0px) + 104px);display:none;width:156px;max-height:60vh;overflow:auto;padding:8px;border-radius:12px;background:rgba(8,16,22,.86);border:1px solid rgba(107,200,194,.45);color:#fff;font:12px/1.3 system-ui,sans-serif}'+
  '#hbp .hbr{display:flex;align-items:baseline;gap:5px}#hbp .hbr b{font-size:26px}#hbp .hbi{color:#ff5a68;font-size:20px;display:inline-block;margin-right:2px}'+
  '#hbp .hbs{display:flex;gap:5px;margin-top:6px}#hbp button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:44px;padding:5px 2px;margin:0;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;font:600 10px system-ui,sans-serif}'+
  '#hbp button.on{background:#c0394a;border-color:#ff8a94}#hbp .hbv{margin-top:4px;font-size:11px}#hbp [data-graph],#hbp [data-ecg],#hbp [data-twelve]{min-height:32px}#hb12{position:absolute;z-index:60;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 96px);max-width:520px;max-height:calc(100% - 170px);overflow:auto;padding:8px;border-radius:12px;background:rgba(8,16,22,.97);border:1px solid rgba(107,200,194,.45);color:#fff;font:11px/1.3 system-ui,sans-serif}#hb12[hidden]{display:none}#hb12 .hbh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:13px;font-weight:600}#hb12 button{min-width:44px;min-height:36px;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:600 12px system-ui,sans-serif}#hb12 canvas{display:block;width:100%;height:auto}#hb12 p{margin:6px 0 0;opacity:.75}#hbe{position:absolute;z-index:6;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 62px);max-width:520px;padding:6px 8px;border-radius:12px;background:rgba(8,16,22,.86);border:1px solid rgba(107,200,194,.45);color:#fff;font:10px/1.3 system-ui,sans-serif;pointer-events:none}#hbe[hidden]{display:none}#hbe canvas{display:block;width:100%;height:52px}#hbe .hbc{display:flex;gap:3px;margin-top:3px}#hbe [data-step]{flex:1;text-align:center;padding:3px 1px;border-radius:6px;border:1px solid rgba(255,255,255,.2);white-space:nowrap}#hbe [data-step].on{background:#ffe36a;color:#111;border-color:#ffe36a}#hbp canvas{width:140px;height:100px;margin-top:6px}#hbp .hbl{display:block;margin-top:6px;font-size:10px;font-weight:600}#hbp select{display:block;width:100%;min-height:32px;margin-top:2px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:#14232e;color:#fff;font:11px system-ui,sans-serif}#hbp .hbn{margin-top:4px;font-size:10px;line-height:1.35;color:#ffe36a}#hbp small{display:block;margin-top:6px;opacity:.7;font-size:10px}';
 document.head.appendChild(st);
 panel=document.createElement('div');panel.id='hbp';
 panel.innerHTML='<div class="hbr"><span class="hbi">♥</span><b></b><span>beats / min</span></div>'+
  '<div class="hbs"><button type="button" data-sex="male">'+ICON.male+'Male</button><button type="button" data-sex="female">'+ICON.female+'Female</button><button type="button" data-snd></button></div>'+
  '<label class="hbl">Rhythm<select>'+Object.keys(RHYTHMS).map(function(k){return '<option value="'+k+'">'+RHYTHMS[k][0]+'</option>'}).join('')+'</select></label><div class="hbn" aria-live="polite"></div>'+
  '<div class="hbv"></div><div class="hbs"><button type="button" data-graph aria-pressed="false">PV graph</button><button type="button" data-ecg class="on" aria-pressed="true">ECG</button></div><div class="hbs"><button type="button" data-twelve aria-pressed="false">12-lead ECG</button></div>'+
  '<canvas width="280" height="200" role="img" aria-label="Left ventricle pressure-volume loop" hidden></canvas>'+
  '<small>Educational model, not for diagnosis. Female changes the normal heart rate only.</small>';
 panel.querySelector('select').addEventListener('change',function(e){setRhythm(e.target.value)});
 panel.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;e.stopPropagation();
  if(b.dataset.sex)setSex(b.dataset.sex);
  else if(b.hasAttribute('data-graph')){
   var c=panel.querySelector('canvas');c.hidden=!c.hidden;b.classList.toggle('on',!c.hidden);b.setAttribute('aria-pressed',!c.hidden);
  }else if(b.hasAttribute('data-twelve')){
   setSheet(sheet.hidden);
  }else if(b.hasAttribute('data-ecg')){
   ecgOn=!ecgOn;strip.hidden=!ecgOn;b.classList.toggle('on',ecgOn);b.setAttribute('aria-pressed',ecgOn);
  }else{muted=!muted;unlock();render()}
 });
 dv.appendChild(panel);
 strip=document.createElement('div');strip.id='hbe';
 strip.innerHTML='<span>ECG lead II (illustrative, timed to the model) and conduction path</span><canvas width="720" height="104" role="img" aria-label="Moving ECG trace, lead II"></canvas><div class="hbc">'+
  PATH.map(function(s){return '<span data-step>'+s+'</span>'}).join('')+'</div>';
 dv.appendChild(strip);
 sheet=document.createElement('div');sheet.id='hb12';sheet.hidden=true;
 sheet.innerHTML='<div class="hbh"><span>12-lead ECG</span><button type="button" aria-label="Close 12-lead ECG">Close</button></div>'+
  '<canvas width="720" height="696" role="img" aria-label="Moving 12-lead ECG: limb leads on the left, chest leads on the right"></canvas>'+
  '<p>Typical normal adult shapes, drawn for study and timed to the heartbeat. Not a recording and not for diagnosis.</p>';
 sheet.querySelector('button').addEventListener('click',function(e){e.stopPropagation();setSheet(false)});
 dv.appendChild(sheet);
}
function render(){
 if(!panel)return;
 var m=model(),r=Math.round;
 panel.querySelector('b').textContent=rhythm==='vf'?'0':r(m.bpm);
 panel.querySelector('select').value=rhythm;panel.querySelector('.hbn').textContent=RHYTHMS[rhythm][1];
 panel.querySelector('.hbv').innerHTML=(rhythm==='af'||rhythm==='pvc'||rhythm==='block'?'Average over beats<br>':'')+'BP '+r(m.sys)+'/'+r(m.dia)+' mmHg<br>Stroke '+r(m.sv)+' mL \u00b7 '+m.co.toFixed(1)+' L/min';
 panel.querySelectorAll('[data-sex]').forEach(function(b){var on=b.dataset.sex===sex;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 var s=panel.querySelector('[data-snd]');
 s.innerHTML=(muted?ICON.off:ICON.on)+(muted?'Muted':'Sound');s.setAttribute('aria-label',muted?'Turn heart sound on':'Mute heart sound');
}
/* left ventricle pressure-volume loop with a dot at the present moment */
function graph(){
 var c=panel.querySelector('canvas');if(c.hidden)return;
 var g=c.getContext('2d'),m=model(),x=HeartModel.at(m,phase(m.T));
 var vmax=Math.max(150,m.edv+10),pmax=Math.max(150,m.plvMax+10);
 var X=function(v){return 30+(v-20)/(vmax-20)*242},Y=function(p){return 172-p/pmax*160};
 g.clearRect(0,0,280,200);g.strokeStyle='#9aa0ac';g.lineWidth=2;g.beginPath();g.moveTo(30,8);g.lineTo(30,172);g.lineTo(276,172);g.stroke();
 g.fillStyle='#cfd6dd';g.font='18px system-ui,sans-serif';g.fillText('LV volume (mL)',84,195);
 g.save();g.translate(20,150);g.rotate(-Math.PI/2);g.fillText('Pressure (mmHg)',0,0);g.restore();
 g.strokeStyle='#ff8a94';g.lineWidth=3;g.beginPath();
 for(var i=0;i<m.s.length;i+=8)g[i?'lineTo':'moveTo'](X(m.s[i].vlv),Y(m.s[i].plv));
 g.stroke();
 g.fillStyle='#ffe36a';g.beginPath();g.arc(X(x.vlv),Y(x.plv),7,0,7);g.fill();
}
function setSex(v){
 if(!RATE[v]||v===sex)return;
 sex=v;restart();
}
function restart(){
 origin=now();next=null;
 if(ac){level(0);out.disconnect();out=ac.createGain();out.gain.value=host&&!muted?1:0;out.connect(ac.destination)}
 render();
}
function setRhythm(v){
 if(!RHYTHMS[v]||v===rhythm)return;
 rhythm=v;restart();
}
function stop(){
 clearInterval(timer);timer=0;next=null;if(host)host.classList.remove('hb-open');host=null;level(0);
 if(panel){panel.style.display='none';strip.hidden=true;sheet.hidden=true}
}
function tick(){
 if(!host.classList.contains('open')){setSheet(false);setRhythm('normal');stop();return}
 if(now()-seen>.8){stop();return}
 schedule();level(muted?0:1);graph();trace();twelve();
 var i=panel.querySelector('.hbi');i.style.transform='scale('+(1+.35*state().v)+')';
}
/* called by the viewer on every frame of the live heart view */
function show(dv){
 seen=now();
 if(!panel)build(dv);
 if(!host){host=dv;dv.classList.add('hb-open');panel.style.display='block';strip.hidden=!ecgOn;setSheet(sheetOn);render()}
 if(!timer)timer=setInterval(tick,25);
}

['pointerup','touchend','click'].forEach(function(n){addEventListener(n,unlock,true)});
/* follow the Model set chosen in the page header */
addEventListener('message',function(e){
 if(e.origin!==location.origin||!e.data||e.data.type!=='human-atlas:set-sex')return;
 setSex(e.data.sex==='female'||e.data.sex==='pregnancy'?'female':'male');
});

window.HeartBeat={state:state,show:show,setSex:setSex,setRhythm:setRhythm,bpm:function(){return RATE[sex]}};
})();
/* Phone: clean heart controls */
(function(){
var s=document.createElement('style');
s.textContent='@media(max-width:600px){html #hbp{top:calc(env(safe-area-inset-top,0px) + 60px);width:140px;padding:6px}html #hbp .hbr b{font-size:22px}html #hbp .hbr span:nth-of-type(2),html #hbp small{display:none}html #hbp .hbs{margin-top:4px;gap:3px}html #hbp button{min-height:32px;padding:3px 1px}html #hbp [data-clean]{flex:none;width:30px;min-height:28px;margin-left:auto}html #hbp.clean .hbs,html #hbp.clean .hbv,html #hbp.clean canvas,html #hbp.clean~#hbe{display:none}html #hbe>span:not(.grip){display:none}}'+
'html #hbe .grip{display:block;width:100%;height:14px;line-height:14px;border:0;background:none;color:#6bc8c2;pointer-events:auto;touch-action:none}html #hbe.down>:not(.grip){display:none}';
document.head.appendChild(s);
var hidden=[],wheel=null,old='';
function tidy(p){
 hidden.forEach(function(el){el.style.visibility=''});hidden=[];
 if(p.style.display==='none'||innerWidth>600){if(wheel){wheel.style.cssText=old;wheel=null}return}
 document.querySelectorAll('body *').forEach(function(el){
  if(el.children.length||el.closest('#hbp,#hbe,#hb12,script,style'))return;
  var t=el.textContent.trim().toLowerCase();
  if(/^(body \/ heart|5d function$|heart: live pumping$|ventricular ejection:|atrial systole:|diastole:|isovolumic )/.test(t)){el.style.visibility='hidden';hidden.push(el)}
 });
 if(wheel)return;
 var top=p.offsetParent?p.offsetParent.getBoundingClientRect().top:0;
 wheel=Array.prototype.find.call(document.querySelectorAll('button'),function(b){
  var r=b.getBoundingClientRect();
  return !b.closest('#hbp,#hbe,#hb12')&&r.width>35&&r.width<70&&r.left<60&&r.top>top+150&&b.textContent.trim().length<3;
 })||null;
 if(wheel){old=wheel.style.cssText;wheel.style.cssText+=';position:fixed;left:10px;right:auto;bottom:auto;transform:none;z-index:8;top:'+(top+34)+'px'}
}
var wait=setInterval(function(){
 var p=document.getElementById('hbp'),e=document.getElementById('hbe');
 if(!p||!e)return;clearInterval(wait);
 var c=document.createElement('button');c.type='button';c.setAttribute('data-clean','');c.setAttribute('aria-label','Clean view');c.textContent='\uD83D\uDC41';
 c.onclick=function(ev){ev.stopPropagation();p.classList.toggle('clean')};
 p.querySelector('.hbr').appendChild(c);
 var g=document.createElement('button'),y=0;g.type='button';g.className='grip';g.textContent='\u25AC';g.setAttribute('aria-label','Show or hide ECG');
 g.onpointerdown=function(ev){y=ev.clientY;g.setPointerCapture(ev.pointerId)};
 g.onpointerup=function(ev){var d=ev.clientY-y;e.classList.toggle('down',Math.abs(d)<15?!e.classList.contains('down'):d>0)};
 e.insertBefore(g,e.firstChild);
 setInterval(function(){tidy(p)},200);
},300);
})();
/* Heart: hide labels + drag to pan */
(function(){
var st=document.createElement('style');
st.textContent='.hb-nolab{opacity:0!important;pointer-events:none!important}#hbpb{position:fixed;z-index:31;display:none;align-items:center;justify-content:center;padding:0;border-radius:12px;border:1px solid var(--bd,rgba(255,255,255,.25));background:var(--pn,rgba(8,16,22,.86));color:var(--fg,#fff);font:600 12px system-ui,sans-serif}#hbpb.on{background:#c0394a;border-color:#ff8a94;color:#fff}'+
'#hbx{position:fixed;z-index:31;display:none;flex-direction:column;gap:6px}'+
'#hbx button{width:44px;height:44px;min-width:44px;padding:0;margin:0;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(8,16,22,.86);color:#fff;font:600 16px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;line-height:1}'+
'#hbx button.on{background:#c0394a;border-color:#ff8a94}';
document.head.appendChild(st);
var off=false,pan=false,zoomed=false;
function find(sym){
 return Array.prototype.find.call(document.querySelectorAll('button'),function(n){
  if(n.closest('#hbp,#hbe,#hb12,#hbx'))return false;
  var r=n.getBoundingClientRect();
  return n.textContent.trim()===sym&&r.left>innerWidth*.65&&r.width>30&&r.width<70;
 });
}
function fit(){var b=find('\u2212');if(b)b.click()}
var wait=setInterval(function(){
 var p=document.getElementById('hbp');
 if(!p||!p.querySelector('[data-clean]'))return;clearInterval(wait);
 var dv=p.parentElement,row=document.createElement('div'),pb=document.createElement('button');
 row.id='hbx';dv.appendChild(row);
 pb.id='hbpb';pb.type='button';pb.textContent='Pan';pb.setAttribute('aria-label','Pan: drag the heart and its labels');pb.setAttribute('aria-pressed','false');dv.appendChild(pb);
 function setPan(v){
  pan=v;pb.classList.toggle('on',v);pb.setAttribute('aria-pressed',v);
  if(window.__atlasPan)window.__atlasPan.on=v;
 }
 pb.onclick=function(e){e.stopPropagation();setPan(!pan)};
 function add(txt,label,fn){
  var b=document.createElement('button');b.type='button';b.textContent=txt;b.setAttribute('aria-label',label);
  b.onclick=function(e){e.stopPropagation();fn(b)};row.appendChild(b);
 }
 add('\uD83C\uDFF7','Hide or show labels',function(b){off=!off;b.classList.toggle('on',off)});
 add('\u27F2','Center heart',function(){if(window.__atlasPan)window.__atlasPan.reset()});
 setInterval(function(){
  var open=p.style.display!=='none';
  row.style.display=open?'flex':'none';
  var fs=find('\u2922');
  if(fs)fs.style.visibility=open?'hidden':'';
  if(open&&fs){
   var r=fs.getBoundingClientRect();
   pb.style.display='flex';pb.style.left=r.left+'px';pb.style.top=r.top+'px';pb.style.width=r.width+'px';pb.style.height=r.height+'px';row.style.left=r.left+'px';row.style.top=(r.bottom+6)+'px';row.style.width=r.width+'px';
  }else if(!open)pb.style.display='none';
  if(open&&!zoomed){zoomed=true;setTimeout(fit,250)}
  if(!open){zoomed=false;if(pan){setPan(false);if(window.__atlasPan)window.__atlasPan.reset()}}
  dv.querySelectorAll('*').forEach(function(el){
   if(el.closest('#hbp,#hbe,#hb12'))return;
   var t=el.textContent.trim();
   if(t.length<120&&/^(superior|inferior|pulmonary|aorta|right|left|coronary)[^:]{0,40}:/i.test(t))el.classList.toggle('hb-nolab',open&&off);
  });
 },200);
},300);
})();
/* Phone: clean dashboard - panel ek chhoti chip ban jaye, title aur fazool overlay button hat jayein */
(function(){
var st=document.createElement('style');
st.textContent='@media(max-width:600px){'+
'html #hbp.hbmin{width:auto;max-height:none;overflow:visible;padding:5px 9px}'+
'html #hbp.hbmin>:not(.hbr){display:none!important}'+
'html #hbp.hbmin .hbr span{display:none!important}'+
'html #hbp.hbmin .hbr b{font-size:18px}'+
'html #hbp.hbmin .hbr [data-clean]{display:none!important}'+
'html #hbp .hbr{cursor:pointer;-webkit-user-select:none;user-select:none}'+
'html #hbp.hbmin .hbr::after{content:"\\25BE";margin-left:6px;font-size:12px;opacity:.7}'+
'}'+
'#dv.hb-open #dtt{font-size:0!important}'+
'#dv .tx-btn{position:absolute!important;left:10px!important;top:calc(env(safe-area-inset-top,0px) + 10px)!important;margin-top:0!important;z-index:30!important}';
document.head.appendChild(st);
var min=false,tries=0;
var wait=setInterval(function(){
 var p=document.getElementById('hbp');
 if(!p||!p.querySelector('.hbr')){if(++tries>80)clearInterval(wait);return}
 clearInterval(wait);
 if(innerWidth<=600){min=true;p.classList.add('hbmin')}
 p.querySelector('.hbr').addEventListener('click',function(e){
  if(innerWidth>600)return;
  e.stopPropagation();min=!min;p.classList.toggle('hbmin',min);
 });
 setInterval(function(){
  document.querySelectorAll('body *').forEach(function(el){
   if(el.closest('#hbp,#hbe,#hb12,#hbx,#hbpan,script,style,button,a,select,option,li,nav,[data-hbtitle]'))return;
   Array.prototype.slice.call(el.childNodes).forEach(function(n){
    if(n.nodeType!==3)return;
    var v=n.nodeValue||'';
    if(v.trim().length<40&&/heart:\s*live\s*pumping/i.test(v)){
     var w=document.createElement('span');w.style.display='none';w.setAttribute('data-hbtitle','');
     n.parentNode.insertBefore(w,n);w.appendChild(n);
    }
   });
  });
 },400);
},300);
})();
