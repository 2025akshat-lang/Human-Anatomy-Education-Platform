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
 var ea=activation(tc,P.atr_on,P.atr_dur,P.atr_w_on,P.atr_w_off,T),ev=activation(tc,P.ven_on,P.ven_dur,P.ven_w_on,P.ven_w_off,T),
  la=(P.Emin_la+(P.Emax_la-P.Emin_la)*ea)*(y[0]-P.V0_la),lv=(P.Emin_lv+(P.Emax_lv-P.Emin_lv)*ev)*(y[1]-P.V0_lv),
  ra=(P.Emin_ra+(P.Emax_ra-P.Emin_ra)*ea)*(y[2]-P.V0_ra),rv=(P.Emin_rv+(P.Emax_rv-P.Emin_rv)*ev)*(y[3]-P.V0_rv);
 return {ea:ea,ev:ev,la:la,lv:lv,mi:valve(la,lv,P.R_mi),ao:valve(lv,y[4],P.R_ao),tc:valve(ra,rv,P.R_tc),po:valve(rv,y[6],P.R_po),
  sys:(y[4]-y[5])/P.R_sys,ven:(y[5]-ra)/P.R_ven,pul:(y[6]-y[7])/P.R_pul,pv:(y[7]-la)/P.R_pv};
}
function deriv(t,y,T){
 var f=flows(y,t%T,T);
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
/* the sample at tc seconds into the cycle */
function at(m,tc){return m.s[Math.floor(tc/m.T*m.s.length)%m.s.length]}
var api={solve:solve,at:at};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeartModel=api;
})(this);
