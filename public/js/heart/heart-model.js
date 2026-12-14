/* Human Atlas - HEART: closed-loop time-varying elastance model (4 chambers + 4 vascular compliances).
   JavaScript port of scripts/model/heart_model.py; keep the two in step.
   Educational model of a typical resting adult, not validated on patient data and not for diagnosis.
   HeartModel.solve(bpm) returns the settled cycle; results are cached per heart rate. */
(function(root){
'use strict';
var P={V0_la:10,Emin_la:.10,Emax_la:.2028,V0_lv:20,Emin_lv:.075,Emax_lv:2.837,V0_ra:10,Emin_ra:.08,Emax_ra:.30,V0_rv:20,Emin_rv:.04,Emax_rv:.4139,
 R_mi:.006,R_ao:.004,R_tc:.008,R_po:.008,R_sys:1.1681,R_ven:.010,R_pul:.09,R_pv:.010,C_ao:1.4557,C_sv:60,C_pa:3,C_pv:5,
 atr_on:.7777,atr_dur:.085,atr_w_on:.0131,atr_w_off:.0131,ven_on:.8878,ven_dur:.3211,ven_w_on:.012,ven_w_off:.012,K:2};
var Y0=[50,112,50,112,85,5.476,14,9],CYCLES=16,DT=2e-4,cache={};
function logistic(x){return x>60?1:x<-60?0:1/(1+Math.exp(-x))}
function activation(tc,on,dur,wOn,wOff,T){
 var lead=6*wOn,rt=((tc-on+lead)%T+T)%T-lead;
 return logistic(rt/wOn)*logistic((dur-rt)/wOff);
}
function valve(up,down,r){var dp=up-down;return dp/r*logistic(P.K*dp)}
function flows(y,tc,T){
 return circuit(y,activation(tc,P.atr_on,P.atr_dur,P.atr_w_on,P.atr_w_off,T),activation(tc,P.ven_on,P.ven_dur,P.ven_w_on,P.ven_w_off,T));
}
/* pressures and flows for given atrial and ventricular activation */
function circuit(y,ea,ev){
 var la=(P.Emin_la+(P.Emax_la-P.Emin_la)*ea)*(y[0]-P.V0_la),lv=(P.Emin_lv+(P.Emax_lv-P.Emin_lv)*ev)*(y[1]-P.V0_lv),
  ra=(P.Emin_ra+(P.Emax_ra-P.Emin_ra)*ea)*(y[2]-P.V0_ra),rv=(P.Emin_rv+(P.Emax_rv-P.Emin_rv)*ev)*(y[3]-P.V0_rv);
 return {ea:ea,ev:ev,la:la,lv:lv,mi:valve(la,lv,P.R_mi),ao:valve(lv,y[4],P.R_ao),tc:valve(ra,rv,P.R_tc),po:valve(rv,y[6],P.R_po),
  sys:(y[4]-y[5])/P.R_sys,ven:(y[5]-ra)/P.R_ven,pul:(y[6]-y[7])/P.R_pul,pv:(y[7]-la)/P.R_pv};
}
function deriv(t,y,T){return rates(flows(y,t%T,T))}
function rates(f){
 return [f.pv-f.mi,f.mi-f.ao,f.ven-f.tc,f.tc-f.po,(f.ao-f.sys)/P.C_ao,(f.sys-f.ven)/P.C_sv,(f.po-f.pul)/P.C_pa,(f.pul-f.pv)/P.C_pv];
}
function add(y,k,h){return y.map(function(v,i){return v+h*k[i]})}
function solve(bpm){
 if(cache[bpm])return cache[bpm];
 var T=60/bpm,n=Math.round(T/DT),dt=T/n,y=Y0.slice(),s=[],c,i;
 for(c=0;c<CYCLES;c++)for(i=0;i<n;i++){
  var t=i*dt;
  if(c===CYCLES-1){
   var f=flows(y,t,T);
   s.push({tc:t,ea:f.ea,ev:f.ev,plv:f.lv,vlv:y[1],pao:y[4],mi:f.mi,ao:f.ao});
  }
  var k1=deriv(t,y,T),k2=deriv(t+dt/2,add(y,k1,dt/2),T),k3=deriv(t+dt/2,add(y,k2,dt/2),T),k4=deriv(t+dt,add(y,k3,dt),T);
  y=y.map(function(v,j){return v+dt/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j])});
 }
 var col=function(k){return s.map(function(x){return x[k]})},max=function(a){return Math.max.apply(null,a)},min=function(a){return Math.min.apply(null,a)};
 var closes=function(k){for(var j=0;j<s.length;j++)if(s[(j+n-1)%n][k]>0&&s[j][k]<=0)return s[j].tc;return 0};
 var edv=max(col('vlv')),esv=min(col('vlv'));
 return cache[bpm]={bpm:bpm,T:T,s:s,edv:edv,esv:esv,sv:edv-esv,co:(edv-esv)*bpm/1000,sys:max(col('pao')),dia:min(col('pao')),plvMax:max(col('plv')),
  s1:closes('mi'),s2:closes('ao')};
}
/* ---------- rhythms ---------- */
/* Each rhythm is a repeating loop of atrial (P) and ventricular (R) events, in seconds.
   Contraction follows each event by the same delays as the normal beat. */
var ATRIAL_DELAY=.1477,VENTRICULAR_DELAY=.0978,EDT=4e-4;
var AF_GAPS=[.62,.48,.81,.45,.55,.70,.42,.66,.50,.92,.47,.58];
function events(name){
 var p=[],q=[],T,i;
 if(name==='af'){T=0;for(i=0;i<AF_GAPS.length;i++){q.push({R:T+.2});T+=AF_GAPS[i]}}
 else if(name==='pvc'){
  T=4*5/6;
  [0,1,2].forEach(function(n){q.push({R:.2+n*5/6})});
  q.push({R:.2+2*5/6+.5,wide:true});
  for(i=0;i<4;i++)p.push({t:.04+i*5/6,cond:i<3});
 }
 else if(name==='block'){
  T=12;
  for(i=0;i<15;i++)p.push({t:.1+i*.8,cond:false});
  for(i=0;i<8;i++)q.push({R:.5+i*1.5,wide:true});
 }
 else T=4;
 return {T:T,p:p,q:q};
}
function loop(name){
 var e=events(name),T=e.T,n=Math.round(T/EDT),dt=T/n,half=dt/2,A=new Float64Array(2*n),V=new Float64Array(2*n),i,c;
 function put(arr,on,dur,wOn,wOff,q){
  var lead=6*wOn,from=Math.floor((on-lead)/half),to=Math.ceil((on+dur+8*wOff)/half);
  for(var j=from;j<=to;j++){
   var rt=j*half-on,k=((j%(2*n))+2*n)%(2*n),v=q*logistic(rt/wOn)*logistic((dur-rt)/wOff);
   if(v>arr[k])arr[k]=v;
  }
 }
 e.p.forEach(function(x){put(A,x.t+ATRIAL_DELAY,P.atr_dur,P.atr_w_on,P.atr_w_off,1)});
 e.q.forEach(function(x){put(V,x.R+VENTRICULAR_DELAY,x.wide?P.ven_dur+.03:P.ven_dur,x.wide?.025:P.ven_w_on,x.wide?.02:P.ven_w_off,x.wide?.8:1)});
 /* fibrillating ventricles only quiver: a small, fast, useless activation */
 if(name==='vf')for(i=0;i<2*n;i++)V[i]=.05+.02*Math.sin(2*Math.PI*21*i/(2*n))+.015*Math.sin(2*Math.PI*34*i/(2*n));
 var d=function(j,y){var k=j%(2*n);return rates(circuit(y,A[k],V[k]))};
 var y=Y0.slice(),s=[],passes=Math.max(2,Math.ceil(16/T)),ejected=0;
 for(c=0;c<passes;c++)for(i=0;i<n;i++){
  if(c===passes-1){
   var f=circuit(y,A[2*i],V[2*i]);
   ejected+=f.ao*dt;
   if(i%5===0)s.push({tc:i*dt,ea:f.ea,ev:f.ev,plv:f.lv,vlv:y[1],pao:y[4],mi:f.mi,ao:f.ao});
  }
  var k1=d(2*i,y),k2=d(2*i+1,add(y,k1,dt/2)),k3=d(2*i+1,add(y,k2,dt/2)),k4=d(2*i+2,add(y,k3,dt));
  y=y.map(function(v,j){return v+dt/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j])});
 }
 var col=function(k){return s.map(function(x){return x[k]})},max=function(a){return Math.max.apply(null,a)},min=function(a){return Math.min.apply(null,a)};
 var beats=e.q.length,snd=[];
 e.q.forEach(function(x){
  snd.push({t:(x.R+.03)%T,s:1});
  var from=Math.round(x.R/T*s.length);
  for(var j=from+1;j<from+Math.round(.7/T*s.length);j++)if(s[(j-1)%s.length].ao>1&&s[j%s.length].ao<=1){snd.push({t:s[j%s.length].tc,s:2});break}
 });
 return {bpm:beats/T*60,T:T,s:s,p:e.p,q:e.q,snd:snd,edv:max(col('vlv')),esv:min(col('vlv')),sys:max(col('pao')),dia:min(col('pao')),plvMax:max(col('plv')),
  sv:beats?ejected/beats:0,co:ejected/T*60/1000};
}
var RATES={brady:45,tachy:120};
/* 'normal' uses the given sinus rate; the other rhythms have their own */
function rhythm(name,sinus){
 var key=name+(name==='normal'?sinus:'');
 if(cache[key])return cache[key];
 var m;
 if(name==='normal'||RATES[name]){
  var b=solve(RATES[name]||sinus),R=((b.s1-.03)%b.T+b.T)%b.T;
  m={bpm:b.bpm,T:b.T,s:b.s,edv:b.edv,esv:b.esv,sv:b.sv,co:b.co,sys:b.sys,dia:b.dia,plvMax:b.plvMax,
   p:[{t:R-.16,cond:true}],q:[{R:R}],snd:[{t:b.s1,s:1},{t:b.s2,s:2}]};
 }else m=loop(name);
 m.name=name;
 return cache[key]=m;
}
/* the sample at tc seconds into the cycle */
function at(m,tc){return m.s[Math.floor(tc/m.T*m.s.length)%m.s.length]}
var api={solve:solve,rhythm:rhythm,at:at};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeartModel=api;
})(this);
