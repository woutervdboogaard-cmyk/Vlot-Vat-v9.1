const STORE_KEY = "vlotvast_v6";
const defaultState = {
  settings:{ activeProfileId:"p1", sessionRounds:8, stickerThreshold:0.7, requireGoodForSticker:true, voiceName:null },
  profiles:[{id:"p1", name:"Kind 1"}],
  data:{ "p1":{ stickers:[], sessions:{completed:0, good:0}, stats:{ numbers:{}, letters:{} } } }
};
const STICKERS=[{id:"fox",name:"Vosje",emo:"🦊"},{id:"unicorn",name:"Unicorn",emo:"🦄"},{id:"dino",name:"Dino",emo:"🦖"},{id:"owl",name:"Uil",emo:"🦉"},{id:"panda",name:"Panda",emo:"🐼"},{id:"cat",name:"Kat",emo:"🐱"},{id:"dog",name:"Hond",emo:"🐶"},{id:"bee",name:"Bij",emo:"🐝"},{id:"lady",name:"Lieveheersbeestje",emo:"🐞"},{id:"frog",name:"Kikker",emo:"🐸"},{id:"whale",name:"Walvis",emo:"🐳"},{id:"turtle",name:"Schildpad",emo:"🐢"}];
const letterSounds={a:"ah",b:"buh",c:"suh",d:"duh",e:"eh",f:"fuh",g:"guh",h:"huh",i:"ih",j:"yuh",k:"kuh",l:"luh",m:"muh",n:"nuh",o:"oh",p:"puh",q:"kuh",r:"ruh",s:"suh",t:"tuh",u:"uh",v:"vuh",w:"wuh",x:"iks",y:"ie",z:"zuh"};
function clone(o){return JSON.parse(JSON.stringify(o));}
function mergeDeep(t,s){for(const k of Object.keys(s||{})){if(s[k]&&typeof s[k]==="object"&&!Array.isArray(s[k])){t[k]=mergeDeep(t[k]||{},s[k]);}else t[k]=s[k];}return t;}
function loadState(){try{const raw=localStorage.getItem(STORE_KEY);if(!raw) return clone(defaultState);return mergeDeep(clone(defaultState),JSON.parse(raw));}catch(e){return clone(defaultState);}}
function saveState(state){localStorage.setItem(STORE_KEY,JSON.stringify(state));}
function getActiveProfile(state){const id=state.settings.activeProfileId; if(!state.data[id]) state.data[id]={stickers:[],sessions:{completed:0,good:0},stats:{numbers:{},letters:{}}}; return state.data[id];}
function setActiveProfile(state,id){state.settings.activeProfileId=id; if(!state.data[id]) state.data[id]={stickers:[],sessions:{completed:0,good:0},stats:{numbers:{},letters:{}}}; saveState(state);}
function choice(a){return a[Math.floor(Math.random()*a.length)];}
function shuffle(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
function ensureStat(map,key){if(!map[key]) map[key]={seen:0,correct:0,streak:0};return map[key];}
function pickAdaptiveKey(keys,statsMap){const weights=keys.map(k=>{const s=ensureStat(statsMap,k);const acc=s.seen?(s.correct/s.seen):0;const need=1.1-acc;const streakPenalty=clamp(1-(s.streak*0.18),0.35,1);return clamp((0.2+need)*streakPenalty,0.1,2.2);});const total=weights.reduce((a,b)=>a+b,0);let r=Math.random()*total;for(let i=0;i<keys.length;i++){r-=weights[i];if(r<=0) return keys[i];}return keys[keys.length-1];}
function speakNL(text,voiceName=null){if(!("speechSynthesis" in window)) return;const u=new SpeechSynthesisUtterance(text);u.lang="nl-NL";const voices=speechSynthesis.getVoices?speechSynthesis.getVoices():[];if(voiceName){const v=voices.find(x=>x.name===voiceName);if(v) u.voice=v;}else{const nl=voices.filter(v=>(v.lang||"").toLowerCase().startsWith("nl"));if(nl.length) u.voice=nl[0];}u.rate=0.95;u.pitch=1.05;window.speechSynthesis.cancel();window.speechSynthesis.speak(u);}
function autoPickSiriFemale(){if(!("speechSynthesis" in window)) return null;const voices=speechSynthesis.getVoices?speechSynthesis.getVoices():[];const nl=voices.filter(v=>(v.lang||"").toLowerCase().startsWith("nl"));const siri=nl.find(v=>(v.name||"").toLowerCase().includes("siri"));if(siri) return siri.name;const hints=["female","vrouw","fem","saskia","lotte","emma","noor","anna","claire"];const fem=nl.find(v=>hints.some(h=>(v.name||"").toLowerCase().includes(h)));if(fem) return fem.name;return nl[0]?.name||null;}
function confetti(){const c=document.createElement("div");c.className="confetti";for(let i=0;i<20;i++){const p=document.createElement("i");p.style.left=(Math.random()*100)+"vw";p.style.animationDuration=(0.9+Math.random()*0.7)+"s";p.style.background=`hsl(${Math.floor(Math.random()*360)},85%,65%)`;c.appendChild(p);}document.body.appendChild(c);setTimeout(()=>c.remove(),1600);}
function spark(){const s=document.createElement("div");s.className="spark";s.innerHTML="<span></span>";document.body.appendChild(s);setTimeout(()=>s.remove(),650);}
function awardSticker(profile){const owned=new Set(profile.stickers);const candidates=STICKERS.filter(s=>!owned.has(s.id));const pick=candidates.length?choice(candidates):choice(STICKERS);if(!owned.has(pick.id)) profile.stickers.push(pick.id);return pick;}
function stickerById(id){return STICKERS.find(s=>s.id===id);}

