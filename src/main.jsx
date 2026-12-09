import React from "react";
import ReactDOM from "react-dom/client";
import htm from "htm";
import PHONE_COUNTRIES from "./phoneCountries.json";
import "./styles.css";

const html = htm.bind(React.createElement);

const { useState, useEffect, useMemo, useRef, useId } = React;
const REV=["$0–$50K","$50K–$100K","$100K–$250K","$250K–$500K","$500K–$1M","$1M–$2M","$3M+"];
const CATS=["Offer & Positioning","Content & Attention","Lead Generation","Conversion"];
const VIDEOS=[
{t:"The Perfect Offer",d:"Offer creation, positioning, messaging, pricing",youtubeId:"U7oAryJ50bs"},
{t:"The Perfect Attention System",d:"Content, copywriting, branding, attracting the right audience",youtubeId:"72eVJEBVNUc"},
{t:"The Perfect Lead Generation System",d:"Lead magnets, landing pages, Meta Ads, generating enquiries",youtubeId:"m1Z-OH9TRdI"},
{t:"The Perfect Conversion System",d:"Sales scripts, sales process, proof, converting enquiries",youtubeId:"yR9xWssR7mE"}];
const SCALE_VIDEOS={
 "Commodity Constraint":{t:"Commodity Constraint",d:"A personalized video about overcoming the commodity constraint",youtubeId:"JKpDrQDhUPA"},
 "Lead Generation Constraint":{t:"Lead Generation Constraint",d:"A personalized video about overcoming the lead generation constraint",youtubeId:"ivns3n-sal0"},
 "Closing Constraint":{t:"Closing Constraint",d:"A personalized video about overcoming the closing constraint",youtubeId:"0IP0PjbM2Gg"},
 "Dependent upon referrals Constraint":{t:"Dependent upon referrals Constraint",d:"A personalized video about building a pipeline beyond referrals",youtubeId:"XK4MkI6ugRE"}
};
const VIDEO_ORIGINS=["https://www.youtube-nocookie.com","https://www.youtube.com","https://i.ytimg.com"];
function warmVideoConnections(){
 const warmed=new Set(Array.from(document.head.querySelectorAll('link[rel="preconnect"]'),link=>link.href));
 VIDEO_ORIGINS.forEach(origin=>{
  if(warmed.has(origin))return;
  const link=document.createElement("link");
  link.rel="preconnect";link.href=origin;link.crossOrigin="anonymous";
  document.head.appendChild(link);
 });
}
const ORDER=[[0,1,2,3],[1,0,2,3],[2,0,1,3],[3,0,1,2]];
const QS=[
["How clearly does your company communicate why customers should choose your product or service?",["Customers clearly understand our value and why we’re different.","Customers understand what we offer, but our differentiation isn’t very clear.","Customers frequently compare us with competitors or cheaper alternatives.","We struggle to communicate why customers should choose us."]],
["How effectively is your content helping you attract potential customers and generate enquiries?",["I'm consistently getting views and generating qualified enquiries.","I'm getting views, but very few people are enquiring about my business.","I'm posting content, but I'm not getting enough views or enquiries.","I'm getting leads, but most of them are unqualified."]],
["How effectively can you convert qualified leads into paying customers?",["We consistently convert most of our qualified leads into customers.","We close some qualified leads, but lose several potential customers.","We get qualified leads, but struggle to convince them to buy.","We get qualified leads, but can't close them into paying customers."]],
["How consistently can you attract customers without depending on referrals?",["We consistently create content and generate customers without depending on referrals.","We create content, but struggle to maintain consistency.","We depend heavily on referrals because we don't have enough time to create content.","We don't have enough time to create content, and most of our customers come through referrals."]]];
const LV=["Rookie","Scout","Operator","Strategist","Closer","Boss"];
const KEY="tbl_prospect";
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const newP=()=>({id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)),answers:[],progress:{}});
let timer;
function save(p){try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}
 clearTimeout(timer);timer=setTimeout(async()=>{try{const db=await window.claude.use("db");if(db)await db.doc("prospects/"+p.id).set(p)}catch(e){}},800)}
const go=(id,behavior="smooth")=>{const e=document.getElementById(id);e&&e.scrollIntoView({behavior})};
const scores=a=>a.map(x=>x);
const topIdx=s=>s.indexOf(Math.max(...s));

function Player({v,prog,onProg,onDone}){
 const [run,setRun]=useState(false);const pct=prog.pct||0;
 useEffect(()=>{setRun(false)},[v.t]);
 useEffect(()=>{if(!run||v.src)return;const i=setInterval(()=>{const n=Math.min(100,(prog.pct||0)+4);onProg({pct:n,done:!!prog.done||n>=100});if(n>=100){setRun(false);onDone()}},300);return()=>clearInterval(i)});
 if(v.youtubeId)return html`<div class="youtube-player"><iframe src=${"https://www.youtube-nocookie.com/embed/"+v.youtubeId+"?autoplay=1&mute=1&playsinline=1&controls=1&rel=0&origin="+encodeURIComponent(window.location.origin)} title=${v.t} loading="eager" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen=${true}/></div>`;
 if(v.src)return html`<video src=${v.src} controls onLoadedMetadata=${e=>{if(prog.time)e.target.currentTime=prog.time}} onTimeUpdate=${e=>{const t=e.target;onProg({time:t.currentTime,pct:Math.round(t.currentTime/t.duration*100)||0})}} onEnded=${()=>{onProg({pct:100,done:true});onDone()}}/>`;
 const full=prog.done&&pct>=100;
 return html`<div class="ph"><div class="c" style=${{padding:20}}><div style=${{marginBottom:10}}>${v.t}</div>
 <button class="btn" type="button" onClick=${()=>{if(full){onProg({pct:0});setRun(true)}else setRun(!run)}}>${run?"Pause":full?"Replay ↻":pct>0?"Resume":"Play"}</button>
 <div class="pb" style=${{width:220,margin:"14px auto 0"}}><i style=${{width:pct+"%"}}/></div><div class="fine" style=${{marginTop:6}}>${pct}% · demo player</div></div></div>`;
}
const PHONE_COUNTRY_BY_CODE=countryCode=>PHONE_COUNTRIES.find(country=>country.countryCode===countryCode);
const countryCodeForDial=dialCode=>{
 const preferred={"+1":"US","+7":"RU","+44":"GB"}[dialCode];
 const match=PHONE_COUNTRY_BY_CODE(preferred)||PHONE_COUNTRIES.find(country=>country.dialCode===dialCode);
 return (match||PHONE_COUNTRY_BY_CODE("US")).countryCode;
};
const countryCodeForProspect=p=>PHONE_COUNTRY_BY_CODE(p.countryCode)?p.countryCode:countryCodeForDial(p.cc||"+1");
const zoneLabel=zone=>({
 "America/New_York":"ET (Eastern Time)",
 "America/Chicago":"CT (Central Time)",
 "America/Denver":"MT (Mountain Time)",
 "America/Los_Angeles":"PT (Pacific Time)"
}[zone]||zone.replace(/_/g," "));
const zonesFor=countryCode=>{
 const country=PHONE_COUNTRY_BY_CODE(countryCode);
 if(!country)throw new Error("Missing phone-country data for "+countryCode);
 return country.timezones.map(timezone=>[zoneLabel(timezone),timezone]);
};
const zoneFor=countryCode=>zonesFor(countryCode)[0][1];
const dateFormatters=new Map(),timeFormatters=new Map();
const dateFormatter=zone=>{
 if(!dateFormatters.has(zone))dateFormatters.set(zone,new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}));
 return dateFormatters.get(zone);
};
const timeFormatter=zone=>{
 if(!timeFormatters.has(zone))timeFormatters.set(zone,new Intl.DateTimeFormat("en-US",{timeZone:zone,hour:"numeric",minute:"2-digit",hour12:true,timeZoneName:"short"}));
 return timeFormatters.get(zone);
};
const istFormatter=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"});
const dateInZone=(date,zone)=>{
 const parts=dateFormatter(zone).formatToParts(date);
 const part=type=>parts.find(p=>p.type===type).value;
 return part("year")+"-"+part("month")+"-"+part("day");
};
const shiftDate=(value,days)=>{
 const [year,month,day]=value.split("-").map(Number);
 return new Date(Date.UTC(year,month-1,day+days,12)).toISOString().slice(0,10);
};
const timeInZone=(date,zone)=>timeFormatter(zone).format(date);
const istTime=(date)=>istFormatter.format(date)+" IST";
function slotsForDate(date,zone){
 if(!date)return[];
 const now=Date.now(),slots=[];
 for(let offset=-1;offset<=1;offset++){
  const [year,month,day]=shiftDate(date,offset).split("-").map(Number);
  for(let minute=300;minute<1380;minute+=30){
   const start=new Date(Date.UTC(year,month-1,day,Math.floor(minute/60),minute%60)-330*60*1000);
   if(start.getTime()<=now||dateInZone(start,zone)!==date)continue;
   const end=new Date(start.getTime()+30*60*1000);
   slots.push({value:start.toISOString(),label:timeInZone(start,zone)+" – "+timeInZone(end,zone),ist:istTime(start)});
  }
 }
 return slots.sort((a,b)=>a.value.localeCompare(b.value));
}
const MSG={name:"your name",email:"a valid email",mobile:"a valid mobile number",revenue:"your annual revenue",type:"your type of business",socialMediaStatus:"whether you have social media",constraint:"your biggest constraint"};
const check=(v,ks)=>{for(const k of ks){const x=(v[k]||"").trim();if(!x||(k==="mobile"&&!/^[0-9 -]{6,15}$/.test(x))||(k==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)))return"Please fill in "+MSG[k]+"."}return""};
function useForm(init){const [v,setV]=useState(init);return [v,k=>({value:v[k]||"",onChange:e=>{const x=e.target.value;setV(o=>({...o,[k]:x}))}}),setV]}
const Fld=({l,children})=>html`<label>${l}${children}</label>`;
function Phone({bind,onCountryChange}){
 const country=bind("countryCode");
 const onChange=e=>{country.onChange(e);if(onCountryChange)onCountryChange(e.target.value)};
 return html`<div class="phn"><select name="countryCode" ...${{...country,onChange}}>${PHONE_COUNTRY_OPTIONS}</select><input name="mobile" type="tel" inputMode="tel" placeholder="Mobile number" ...${bind("mobile")}/></div>`;
}
const PHONE_COUNTRY_OPTIONS=PHONE_COUNTRIES.map(c=>html`<option key=${c.countryCode} value=${c.countryCode}>${c.countryName} (${c.dialCode})</option>`);
const RevSel=({bind,ph})=>html`<select name="revenue" ...${bind("revenue")}><option value="">${ph}</option>${REV.map(r=>html`<option key=${r} value=${r}>${r}</option>`)}</select>`;
function AccessForm({p,onDone}){
 const [v,bind]=useForm({name:p.name||"",countryCode:countryCodeForProspect(p),mobile:p.mobile||"",email:p.email||"",revenue:p.revenue||"",type:p.type||""});const [err,setErr]=useState("");
 const send=()=>{const e=check(v,["name","mobile","email","revenue","type"]);setErr(e);if(!e)onDone(v)};
 return html`<div class="pop" id="aform" style=${{display:"grid",gap:14,marginTop:8}}><h3 style=${{fontSize:"1.4rem"}}>Unlock the other 3 videos</h3>
 <${Fld} l="Name"><input name="name" ...${bind("name")}/><//>
 <${Fld} l="Mobile Number"><${Phone} bind=${bind}/><//>
 <${Fld} l="Email"><input name="email" type="email" ...${bind("email")}/><//>
 <${Fld} l="Annual Revenue (USD)"><${RevSel} bind=${bind} ph="Select annual revenue"/><//>
 <${Fld} l="Type of Business"><input name="type" placeholder="What kind of business do you run?" ...${bind("type")}/><//>
 ${err&&html`<p class="err">⚠ ${err}</p>`}<button class="btn" type="button" onClick=${send}>ACCESS THE PERFECT COMPANY</button></div>`}

function Journey({p,up,onFinish}){
 const [sel,setSel]=useState(null),[showF,setShowF]=useState(false);
 const n=p.answers.length,fin=n===4,res=fin?topIdx(p.answers):null;
 const seq=fin?ORDER[res]:[],prog=i=>p.progress[i]||{};
 const doneN=seq.filter(i=>prog(i).done).length,cur=sel===null?seq[0]:sel;
 const answer=k=>{const a=[...p.answers,k],patch={answers:a};if(a.length===4){const r=topIdx(a);Object.assign(patch,{result:CATS[r],firstVideo:VIDEOS[r].t,scores:a})}up(patch)};
 const setProg=(i,pt)=>up({progress:{...p.progress,[i]:{...p.progress[i],...pt}}});
 const unlocked=i=>i===seq[0]||p.accessAt;
 const unlock=()=>{setShowF(true);setTimeout(()=>go("aform","instant"),0)};
 const access=v=>{const country=PHONE_COUNTRY_BY_CODE(v.countryCode);up({name:v.name.trim(),cc:country.dialCode,countryCode:country.countryCode,countryName:country.countryName,mobile:v.mobile.trim(),email:v.email.trim(),revenue:v.revenue,type:v.type.trim(),accessAt:new Date().toISOString()});setSel(seq[1]);setShowF(false);setTimeout(()=>go("vcard","instant"),0)};
 const finished=()=>{if(prog(cur).done)return;if(p.accessAt&&seq.every(i=>i===cur||prog(i).done)){onFinish();return}
  const k=seq.indexOf(cur),nx=[...seq.slice(k+1),...seq.slice(0,k)].find(i=>!prog(i).done);if(p.accessAt&&nx!==undefined)setSel(nx)};
 return html`<section class="c" id="quiz"><div class="w"><h2>Let me show your biggest constraint on your business</h2><p class="sub">Take a 2 min quiz and know your constraint</p>
 <div class="card pop" id="vcard" style=${{maxWidth:760,margin:"28px auto 0"}} key=${n}>
 ${!fin&&html`<div style=${{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:".85rem"}}><span>Question ${n+1} of 4 · ${CATS[n]}</span><span>${n*25}%</span></div>
  <div class="bar" style=${{margin:"8px 0 14px"}}><i style=${{width:n*25+"%"}}/></div>
  <p class="q">${QS[n][0]}</p>${QS[n][1].map((o,k)=>html`<button key=${k} class="opt" type="button" onClick=${()=>answer(k)}><b>${"ABCD"[k]}.</b>${o}</button>`)}`}
 ${fin&&html`<p class="res">Your biggest reported weakness is <em>${CATS[res]}</em>.</p>
  <p class="fine" style=${{margin:"0 0 12px"}}>This is the area you reported as your biggest weakness — not a full diagnosis. Watch your first video below.</p>
  <${Player} v=${VIDEOS[cur]} prog=${prog(cur)} onProg=${pt=>setProg(cur,pt)} onDone=${finished}/>
  <div class="list" id="vlist">
   ${seq.map((i,k)=>{
    if(!unlocked(i))return null;
    const rowClass="vi"+(i===cur?" on":"")+(prog(i).done?" done":"");
    const details=html`<span class="n">${prog(i).done?"✓":k+1}</span><span><b>${VIDEOS[i].t}</b>${k===0?" · your first video":""}<small>${VIDEOS[i].d}</small><div class="pb"><i style=${{width:(prog(i).pct||0)+"%"}}/></div></span>`;
    return html`<button key=${i} type="button" class=${rowClass} onClick=${()=>setSel(i)}>${details}<span class="st">${prog(i).done?"Completed":prog(i).pct?"In progress":"Pending"}</span></button>`;
   })}
   ${seq.some(i=>!unlocked(i))&&html`<div class="locked-video-group">
    ${seq.map((i,k)=>{
     if(unlocked(i))return null;
     const details=html`<span class="n">🔒</span><span><b>${VIDEOS[i].t}</b><small>${VIDEOS[i].d}</small><div class="pb"><i style=${{width:(prog(i).pct||0)+"%"}}/></div></span>`;
     return html`<div key=${i} class="vi lock">${details}</div>`;
    })}
    <div class="locked-video-overlay"><span class="lock-icon" aria-hidden="true">🔒</span><button class="unlock-btn" type="button" onClick=${unlock}>Unlock</button></div>
   </div>`}
  </div>
  ${!p.accessAt&&(showF||prog(seq[0]).done)&&html`<${AccessForm} p=${p} onDone=${access}/>`}
  ${doneN===4&&html`<div class="c pop" style=${{marginTop:14}}><p class="ok">🏆 All 4 videos complete!</p><button class="btn" type="button" onClick=${onFinish}>LET’S SCALE</button></div>`}`}
 </div></div></section>`;
}

function Done({p,onBook,onQuiz}){
 const all=!!p.accessAt&&[0,1,2,3].every(i=>(p.progress[i]||{}).done);
 return html`<section class="c"><div class="w" style=${{maxWidth:640}}>${all?html`<span class="tag">Perfect Company complete</span><h2>You’ve finished all 4 videos</h2>
 <div class="list" style=${{margin:"26px 0"}}>${VIDEOS.map(v=>html`<div key=${v.t} class="vi done"><span class="n">✓</span><span><b>${v.t}</b></span></div>`)}</div>
 <button class="btn" type="button" onClick=${onBook}>LET’S SCALE</button>`:html`<h2>Finish the videos first</h2><p class="sub">Complete all 4 videos to unlock the next step.</p><div style=${{marginTop:22}}><button class="btn" type="button" onClick=${onQuiz}>Continue</button></div>`}</div></section>`}

function Scale({p,up,onSubmitted}){
 const [v,bind,setV]=useForm(()=>{
  const countryCode=countryCodeForProspect(p),initialZones=zonesFor(countryCode);
  const preferredTimezone=initialZones.some(([,value])=>value===p.preferredTimezone)?p.preferredTimezone:initialZones[0][1];
  return{name:p.name||"",email:p.email||"",countryCode,mobile:p.mobile||"",revenue:p.revenue||"",type:p.type||"",constraint:p.result||"",preferredDate:p.preferredDate||"",preferredTime:p.preferredTime||"",preferredTimezone,notes:p.notes||"",socialMediaStatus:p.socialMediaStatus||"",socialMediaLink:p.socialMediaLink||""};
 });const [err,setErr]=useState("");const [dateError,setDateError]=useState("");const [isSubmitting,setIsSubmitting]=useState(false);
 const zoneOptions=useMemo(()=>zonesFor(v.countryCode),[v.countryCode]),zone=zoneOptions.find(([label,value])=>value===v.preferredTimezone)||zoneOptions[0];
 const today=dateInZone(new Date(),zone[1]),minDate=today;
 const dateBind=bind("preferredDate"),timeBind=bind("preferredTime"),zoneBind=bind("preferredTimezone");
 const socialMediaBind=bind("socialMediaStatus");
 const timeSlots=useMemo(()=>slotsForDate(v.preferredDate,zone[1]),[v.preferredDate,zone[1]]),selectedSlot=timeSlots.find(slot=>slot.value===v.preferredTime);
 const changeCountry=countryCode=>{setV(o=>({...o,preferredDate:"",preferredTime:"",preferredTimezone:zoneFor(countryCode)}));setDateError("")};
 const changeDate=e=>{const value=e.target.value;if(value&&value<minDate){setV(o=>({...o,preferredDate:"",preferredTime:""}));setDateError("Please choose today or a later date.");return}
  dateBind.onChange(e);setV(o=>({...o,preferredTime:""}));setDateError("")};
 const changeZone=e=>{const nextMin=dateInZone(new Date(),e.target.value);zoneBind.onChange(e);setV(o=>({...o,preferredTime:"",preferredDate:o.preferredDate&&o.preferredDate<nextMin?"":o.preferredDate}));setDateError(v.preferredDate&&v.preferredDate<nextMin?"Please choose today or a later date in the selected time zone.":"")};
 const changeSocialMedia=e=>{socialMediaBind.onChange(e);if(e.target.value==="No")setV(o=>({...o,socialMediaLink:""}))};
 const send=()=>{
  if(isSubmitting)return;
  let validationError=check(v,["name","email","mobile","revenue","type","socialMediaStatus","constraint"]);
  if(!validationError&&v.socialMediaStatus==="Yes"){
   try{const link=new URL(v.socialMediaLink.trim());if(!["http:","https:"].includes(link.protocol))throw new Error()}
   catch{validationError="Please enter a valid social media link starting with http:// or https://."}
  }
  if(!validationError&&dateError)validationError=dateError;
  if(!validationError&&v.preferredDate&&!selectedSlot)validationError="Please select an available time slot.";
  setErr(validationError);
  if(validationError)return;
  const country=PHONE_COUNTRY_BY_CODE(v.countryCode);
  const submission={name:v.name.trim(),email:v.email.trim(),cc:country.dialCode,countryCode:country.countryCode,countryName:country.countryName,mobile:v.mobile.trim(),revenue:v.revenue,type:v.type.trim(),constraint:v.constraint,preferredDate:v.preferredDate,preferredTime:selectedSlot?selectedSlot.label:"",preferredTimezone:zone[1],preferredTimeZoneLabel:zone[0],preferredAtUTC:selectedSlot?selectedSlot.value:"",preferredAtIST:selectedSlot?selectedSlot.ist:"",notes:v.notes,socialMediaStatus:v.socialMediaStatus,socialMediaLink:v.socialMediaStatus==="Yes"?v.socialMediaLink.trim():"",scaleAt:new Date().toISOString()};
  setIsSubmitting(true);
  onSubmitted(submission);
 };
 return html`<section class="c" id="scale"><div class="w"><span class="tag">Scale form</span><h2>Let’s Scale Your Business</h2><p class="sub">Share a few details about your business.</p>
 <div class="card" style=${{maxWidth:640,margin:"28px auto 0"}} onFocusCapture=${warmVideoConnections}>
 ${html`<div style=${{display:"grid",gap:14}}>
 <${Fld} l="Name"><input name="name" placeholder="Enter your name" ...${bind("name")}/><//>
 <${Fld} l="Email"><input name="email" type="email" placeholder="Enter your email" ...${bind("email")}/><//>
 <${Fld} l="Mobile Number"><${Phone} bind=${bind} onCountryChange=${changeCountry}/><//>
 <${Fld} l="Annual Revenue (USD)"><${RevSel} bind=${bind} ph="Select your annual revenue"/><//>
 <${Fld} l="Type of Business"><select name="type" ...${bind("type")}><option value="">Select type of business</option><option value="Product">Product</option><option value="Service">Service</option><option value="Brick and Motor">Brick and Motor</option><option value="E-Com">E-Com</option><option value="Other">Other</option></select><//>
 <${Fld} l="Biggest Constraint"><select name="constraint" ...${bind("constraint")}><option value="">Select your biggest constraint</option>${["Commodity Constraint","Lead Generation Constraint","Closing Constraint","Dependent upon referrals Constraint"].map(r=>html`<option key=${r} value=${r}>${r}</option>`)}</select><//>
 <${Fld} l="Do you have Social Media?"><select name="socialMediaStatus" ...${{...socialMediaBind,onChange:changeSocialMedia}}><option value="" disabled hidden></option><option value="Yes">Yes</option><option value="No">No</option></select><//>
 ${v.socialMediaStatus==="Yes"&&html`<${Fld} l="Social Media Link"><input name="socialMediaLink" type="url" placeholder="https://..." ...${bind("socialMediaLink")}/><//>`}
 <${Fld} l="Preferred Date"><input name="preferredDate" type="date" min=${minDate} ...${{...dateBind,onChange:changeDate}}/><//>
 ${dateError&&html`<p class="err">${dateError}</p>`}
 ${v.preferredDate&&zoneOptions.length>1&&html`<${Fld} l="Available Time Zone"><select name="preferredTimezone" ...${{...zoneBind,onChange:changeZone}}>${zoneOptions.map(([label,value])=>html`<option key=${value} value=${value}>${label}</option>`)}</select><//>`}
 ${v.preferredDate&&html`${timeSlots.length?html`<${Fld} l="Available Time Slot"><select name="preferredTime" ...${timeBind}><option value="">Select an available time</option>${timeSlots.map(slot=>html`<option key=${slot.value} value=${slot.value}>${slot.label}</option>`)}</select><//>`:html`<p class="fine">No time slots are available on this date. Please choose another date.</p>`}`}
 <${Fld} l="Notes"><textarea name="notes" rows="4" placeholder="Tell us more about your business and what you want to achieve..." ...${bind("notes")}/><//>
 ${err&&html`<p class="err">⚠ ${err}</p>`}<button class="btn" type="button" disabled=${isSubmitting} onClick=${send}>${isSubmitting?"SENDING...":"LET’S SCALE"}</button></div>`}
 </div></div></section>`}

function ScaleThankYou({p,onScale,emailStatus,onRetryEmail}){
 const [prog,setProg]=useState({pct:0});
 const video=SCALE_VIDEOS[p.constraint];
 return html`<section class="light c" id="thank-you"><div class="w" style=${{maxWidth:760}}>
 <span class="tag">Scale form complete</span><h2>Thank you${p.name?", "+p.name.trim().split(/\s+/)[0]:""}!</h2>
 ${p.preferredAtIST&&html`<div class="card" style=${{maxWidth:640,margin:"20px auto 0",textAlign:"left"}}><p style=${{margin:0}}><b>Your selected slot:</b> ${p.preferredDate} · ${p.preferredTime} (${p.preferredTimeZoneLabel})</p><p style=${{margin:"8px 0 0"}}><b>India time:</b> ${p.preferredAtIST}</p></div>`}
 ${video?html`<div class="card" style=${{margin:"28px auto 0",textAlign:"left"}}>
 <h3 style=${{fontSize:"1.4rem"}}>Your biggest constraint is <em style=${{color:"var(--amber)",fontStyle:"normal"}}>${p.constraint}</em>.</h3>
 <p class="fine" style=${{margin:"10px 0 12px"}}>${video.d}. Watch your personalized video below.</p>
 <${Player} v=${video} prog=${prog} onProg=${pt=>setProg(o=>({...o,...pt}))} onDone=${()=>{}}/>
 <div class="email-delivery-status" aria-live="polite">
  ${emailStatus.state==="sending"&&html`<p class="fine" role="status">${emailStatus.message}</p>`}
  ${emailStatus.state==="sent"&&html`<p class="ok" role="status">${emailStatus.message}</p>`}
  ${emailStatus.state==="error"&&html`<div role="alert"><p class="err">${emailStatus.message}</p><button class="btn" type="button" onClick=${onRetryEmail}>RETRY EMAIL</button></div>`}
 </div>
 </div>`:html`<p class="sub">Please complete the scale form to see your personalized video.</p>`}
 <button class="back" type="button" onClick=${onScale}>← Back to scale form</button>
 </div></section>`;
}

const LOGO="/startup-assets/logo.webp";
const STEPS=[
 ["Know Your Customer’s","Desire, belief, pinpoints, objections & characteristics"],
 ["Market Perspective on Your Product","Fact, benefits, uniqueness, features, advantages, deep or emotional benefits & status upgrade"],
 ["Your Competitor’s Mistakes","Claim, offer, product, bad reviews, why people go to competitors, competitor proof and targeted audience"],
 ["5 State of Awareness","Unaware, product aware, solution aware, problem aware & most aware"],
 ["6P’s Frame Work","People, positioning, promise, proof, priority & process"],
 ["Make Content Without Your Face to Nurture Leads(No AI)","Filter out the buying moments & capture customer results from recorded calls"],
 ["Perfect Client Profile (PCP)","Identify your perfect client"],
 ["Indirect Voice of Customer (IVOC)","What customers say and feel about your product"],
 ["Make an Offer","An offer your competitors want to copy"],
 ["Get Free Leads","Give away something useful to attract more audience"],
 ["Build a Business","Build a business your customers buy more from"],
 ["Make Funnels","Create a path that turns a cold audience into customers"],
 ["Make a VSL","Educate customers and handle pre-sales objections"],
 ["Create Ad Account and Landing Page","Create a landing page that converts customers"],
 ["Personalized Ad and Content","Stop people scrolling and make them interested"],
 ["Increase the Show Up Rate","Help people show up to meetings ready to buy"],
 ["Sales Script","A script to help close customers and handle objections"],
 ["7 Days of Email Campaign","A campaign to convert a cold audience into customers"]
];
const PH=[["Research",0,5],["Message & Offer",5,9],["Lead Machine",9,15],["Close",15,18]];
const Logo=()=>html`<img class="lg" src=${LOGO} alt="The Boring Leads"/>`;
function Process(){
 const roadmapRef=useRef();
 const trackRef=useRef();
 const progressRef=useRef();
 const maskPathRef=useRef();
 const dotRef=useRef();
 const endMarkRef=useRef();
 const maskId=useId().replace(/:/g,"");
 const maskUrl=`url(#${maskId})`;

 useEffect(()=>{
  const roadmap=roadmapRef.current;
  const track=trackRef.current;
  const progress=progressRef.current;
  const maskPath=maskPathRef.current;
  const dot=dotRef.current;
  const endMark=endMarkRef.current;
  const svg=track.ownerSVGElement;
  const svgNS="http://www.w3.org/2000/svg";
  let milestones=[];
  let points=[];
  let cumulativeLengths=[0];
  let segmentLengths=[];
  let totalLength=0;
  let scrollFrame=0;
  let active=true;

  const updateRoadProgress=()=>{
   scrollFrame=0;
   if(!totalLength)return;

   const visibleY=window.innerHeight*.55-roadmap.getBoundingClientRect().top;
   const lastPoint=points.length-1;
   let length;

   if(visibleY<=points[0][1]){
    length=0;
   }else if(visibleY>=points[lastPoint][1]){
    length=totalLength;
   }else{
    let segment=1;
    while(points[segment][1]<visibleY)segment++;

    const startY=points[segment-1][1];
    const endY=points[segment][1];
    const portion=(visibleY-startY)/(endY-startY);
    length=cumulativeLengths[segment-1]+portion*segmentLengths[segment-1];
   }

   maskPath.style.strokeDashoffset=totalLength-length;
   milestones.forEach((milestone,index)=>{
    milestone.classList.toggle("visible",length>=cumulativeLengths[index]);
   });

   const position=track.getPointAtLength(length);
   dot.style.transform=`translate(${position.x}px,${position.y}px)`;
   dot.style.opacity=length>=totalLength-1?"0":"1";
   endMark.classList.toggle("on",length>=totalLength-1);
  };

  const buildRoad=()=>{
   milestones=Array.from(roadmap.querySelectorAll(".milestone"));
   const roadmapRect=roadmap.getBoundingClientRect();
   points=milestones.map(milestone=>{
    const number=milestone.querySelector(".milestone-number");
    const numberRect=number.getBoundingClientRect();
    return[
     numberRect.left-roadmapRect.left+numberRect.width/2,
     numberRect.top-roadmapRect.top+numberRect.height/2
    ];
   });

   const previous=points[points.length-2];
   const last=points[points.length-1];
   points.push([
    (previous[0]+last[0])/2,
    last[1]+(window.innerWidth>700?110:96)
   ]);

   let pathData=`M${points[0][0]} ${points[0][1]}`;
   segmentLengths=[];

   for(let i=1;i<points.length;i++){
    const start=points[i-1];
    const end=points[i];
    const handle=(end[1]-start[1])*.75;
    const curve=
     `C${start[0]} ${start[1]+handle} `+
     `${end[0]} ${end[1]-handle} ${end[0]} ${end[1]}`;

    pathData+=curve;

    const measuringPath=document.createElementNS(svgNS,"path");
    measuringPath.setAttribute("d",`M${start[0]} ${start[1]}${curve}`);
    svg.appendChild(measuringPath);
    segmentLengths.push(measuringPath.getTotalLength());
    measuringPath.remove();
   }

   cumulativeLengths=[0];
   segmentLengths.forEach(length=>{
    cumulativeLengths.push(cumulativeLengths[cumulativeLengths.length-1]+length);
   });
   totalLength=cumulativeLengths[cumulativeLengths.length-1];

   [track,progress,maskPath].forEach(path=>path.setAttribute("d",pathData));
   maskPath.style.strokeDasharray=`${totalLength} ${totalLength}`;

   const endpoint=points[points.length-1];
   endMark.setAttribute("transform",`translate(${endpoint[0]},${endpoint[1]})`);
   updateRoadProgress();
  };

  const scheduleUpdate=()=>{
   if(!scrollFrame)scrollFrame=requestAnimationFrame(updateRoadProgress);
  };

  window.addEventListener("scroll",scheduleUpdate,{passive:true});
  window.addEventListener("resize",buildRoad);
  buildRoad();

  if(document.fonts&&document.fonts.ready){
   document.fonts.ready.then(()=>{if(active)buildRoad()});
  }

  return()=>{
   active=false;
   if(scrollFrame)cancelAnimationFrame(scrollFrame);
   window.removeEventListener("scroll",scheduleUpdate);
   window.removeEventListener("resize",buildRoad);
  };
 },[]);

 return html`
  <section className="roadmap-section" id="process">
   <h2 className="roadmap-title">How We Scale in 50 Days</h2>
   <div className="roadmap" ref=${roadmapRef}>
    <svg className="roadmap-svg" aria-hidden="true">
     <defs>
      <mask id=${maskId} maskUnits="userSpaceOnUse" x="-300" y="-300" width="4000" height="20000">
       <path ref=${maskPathRef} fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"></path>
      </mask>
     </defs>
     <path ref=${trackRef} className="road-track"></path>
     <path ref=${progressRef} className="road-progress" mask=${maskUrl}></path>
     <g ref=${endMarkRef} className="end-mark">
      <g className="x-shape"><path d="M-16-16L16 16M16-16L-16 16"></path></g>
     </g>
    </svg>
    <div ref=${dotRef} className="road-dot"></div>
    ${STEPS.map((step,index)=>html`
     <article key=${index} className=${index%2?"milestone right":"milestone"}>
      <span className="milestone-number">${String(index+1).padStart(2,"0")}</span>
      <div className="milestone-card">
       <h3>${step[0]}</h3>
       <p>${step[1]}</p>
      </div>
     </article>
    `)}
   </div>
  </section>`;
}
function Footer({home,quiz}){return html`<footer><div class="w"><div class="footer-columns"><div><div class="footer-brand"><span class="lt"><${Logo}/></span><span class="brand-slogan">Getting Leads is Easy & Boring AF</span></div></div>
 <div><h4>Quick Links</h4><button onClick=${()=>home("top")}>Home</button><button onClick=${()=>home("process")}>How We Work</button><button onClick=${quiz}>Business Quiz</button><button onClick=${()=>home("scale")}>Contact</button></div>
 <div><h4>Connect</h4><div class="connect-links"><a href="https://www.instagram.com/theboringleads?gwpx=MThjOHFlYTJxNTg2MA%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.linkedin.com/in/mohamed-rafiee-544180452/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://youtube.com/@mohamed_rafiee?si=XZ0GU0iJ8dcUw6zZ" target="_blank" rel="noopener noreferrer">YouTube</a><a href="https://www.facebook.com/profile.php?id=61596740920631" target="_blank" rel="noopener noreferrer">Facebook</a></div><a class="connect-personal-link" href="https://www.instagram.com/md.rafiee?hvrq=dHR6ODYzOTJvZGNo&utm_source=qr" target="_blank" rel="noopener noreferrer">Personal Instagram</a></div></div>
 <p class="fine" style=${{marginTop:24}}>© 2026 The Boring Leads · Privacy · Terms</p></div></footer>`}
const webpSrc=src=>src.replace(/\.(?:png|jpe?g)$/i,".webp");
function StartupCard({image,previewImages,title,alt,url,action}){return html`<article class="startup-card">
 ${previewImages
  ?html`<div class="startup-card-preview startup-card-preview-group">${previewImages.map(preview=>html`<picture key=${preview.src}><source srcSet=${webpSrc(preview.src)} type="image/webp"/><img src=${preview.src} alt=${preview.alt} loading="lazy" decoding="async"/></picture>`)}</div>`
  :html`<div class="startup-card-preview"><picture><source srcSet=${webpSrc(image)} type="image/webp"/><img src=${image} alt=${alt} loading="lazy" decoding="async"/></picture></div>`}
 <div class="startup-card-body"><h4>${title}</h4>
 <a class="btn" href=${url} target="_blank" rel="noopener noreferrer">${action}</a></div>
 </article>`}
function StartupShowcase(){return html`<section class="light c" id="startup-showcase"><div class="w"><h2>Check Out My First Startup</h2>
 <div class="startup-groups">
  <div class="startup-group"><h3>Instagram Pages</h3><div class="startup-grid">
   <${StartupCard} image="/startup-assets/instagram-levloxacademy.png" title="Levlox Academy (@levloxacademy)" alt="Preview of the Levlox Academy Instagram profile" url="https://www.instagram.com/levloxacademy" action="View Instagram Page"/>
   <${StartupCard} image="/startup-assets/instagram-levlox-asmi.png" title="Asmi (@levlox.asmi)" alt="Preview of the Asmi Instagram profile" url="https://www.instagram.com/levlox.asmi" action="View Instagram Page"/>
   <${StartupCard} image="/startup-assets/instagram-levlox-hari.png" title="Hari (@levlox.hari)" alt="Preview of the Hari Instagram profile" url="https://www.instagram.com/levlox.hari" action="View Instagram Page"/>
  </div></div>
  <div class="startup-group"><h3>Business & Testimonials</h3><div class="startup-grid">
   <${StartupCard} image="/startup-assets/levlox-landing.png" title="Landing Page" alt="Preview of the Levlox landing page" url="https://levlox.in/abdul" action="View Landing Page"/>
   <${StartupCard} image="/startup-assets/levlox-academy-portal.png" title="Portal Web Page" alt="Preview of the Levlox Academy portal" url="https://www.levloxstudent.com/academy" action="View Portal Web Page"/>
   <${StartupCard} previewImages=${[
    {src:"/startup-assets/previous-testimonial-1.png",alt:"Portrait preview of a woman from a previous startup testimonial"},
    {src:"/startup-assets/previous-testimonial-2.png",alt:"Portrait preview of a woman from a previous startup testimonial"},
    {src:"/startup-assets/previous-testimonial-3.png",alt:"Portrait preview of a man from a previous startup testimonial"}
   ]} title="Testimonials of my previous Startup" url="https://drive.google.com/drive/folders/1GlCW67rxqyGE6_Qyu5eQIjm5uujfPzTL?usp=sharing" action="View Testimonials"/>
  </div></div>
 </div></div></section>`}
const V={"#quiz":"quiz","#done":"done","#book":"book","#thank-you":"thank-you"};const getV=()=>V[location.hash]||"home";
function App(){
 const [p,setP]=useState(()=>{const o=load(),n=newP();if(o&&o.accessAt){const restored={...o};delete restored.scaleAt;return restored}return{...n,id:(o&&o.id)||n.id}});const [v,setV]=useState(getV);const [emailStatus,setEmailStatus]=useState({state:"idle",message:""});
 useEffect(()=>{const f=()=>{setV(getV());window.scrollTo({top:0,behavior:"instant"})};addEventListener("hashchange",f);return()=>removeEventListener("hashchange",f)},[]);
 const up=patch=>setP(o=>{const n={...o,...patch};save(n);return n});
 const deliverScaleEmail=async submission=>{
  try{
   const response=await fetch("/api/scale-submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(submission)});
   let result;
   try{result=await response.json()}catch{throw new Error("We couldn't confirm email delivery. Please retry.")}
   if(!response.ok||result?.success!==true)throw new Error(typeof result?.error==="string"?result.error:"We couldn't send your form right now. Please retry.");
   setEmailStatus({state:"sent",message:"Your details were emailed successfully."});
  }catch(error){
   console.error("Scale form email delivery failed:",error);
   setEmailStatus({state:"error",message:error instanceof Error?error.message:"Email delivery failed. Please retry."});
  }
 };
 const submitScale=submission=>{
  up(submission);
  setEmailStatus({state:"sending",message:"Sending your form details by email…"});
  nav("thank-you");
  void deliverScaleEmail(submission);
 };
 const retryScaleEmail=()=>{
  setEmailStatus({state:"sending",message:"Retrying email delivery…"});
  void deliverScaleEmail(p);
 };
 const [menuOpen,setMenuOpen]=useState(false);
 const nav=h=>{setMenuOpen(false);location.hash=h};const quiz=()=>nav("quiz");
 const home=id=>{setMenuOpen(false);if(v==="home"){id&&go(id)}else{location.hash="home";id&&setTimeout(()=>go(id,"instant"),0)}};
 const head=html`<header><div class="w"><a class="brand" href="#home" onClick=${()=>{setMenuOpen(false);v==="home"&&window.scrollTo(0,0)}}><${Logo}/><span class="brand-slogan">Getting Leads is Easy & Boring AF</span></a>
 <button class="menu-toggle" type="button" aria-label="Toggle menu" aria-expanded=${menuOpen} onClick=${()=>setMenuOpen(o=>!o)}>${menuOpen?"✕":"☰"}</button>
 <nav class=${menuOpen?"open":""}><button class="btn" onClick=${quiz}>LETS FIX YOUR BUSINESS</button><button class="lk" onClick=${()=>home("process")}>Scale in 50 days</button><button class="lk" onClick=${()=>home("scale")}>Let's Scale Together</button></nav></div></header>`;
 if(v==="quiz")return html`<div>${head}<div class="w"><button class="back" onClick=${()=>home()}>← Back to home</button></div><${Journey} p=${p} up=${up} onFinish=${()=>nav("done")}/><${Footer} home=${home} quiz=${quiz}/></div>`;
 if(v==="done")return html`<div>${head}<${Done} p=${p} onBook=${()=>nav("book")} onQuiz=${quiz}/><${Footer} home=${home} quiz=${quiz}/></div>`;
 if(v==="book")return html`<div>${head}<${Scale} p=${p} up=${up} onSubmitted=${submitScale}/><${Footer} home=${home} quiz=${quiz}/></div>`;
 if(v==="thank-you")return html`<div>${head}<${ScaleThankYou} p=${p} onScale=${()=>nav("book")} emailStatus=${emailStatus} onRetryEmail=${retryScaleEmail}/><${Footer} home=${home} quiz=${quiz}/></div>`;
 return html`<div>${head}
 <section class="hero c" id="top"><div class="w"><span class="kick">AI copy, templates & research sucks in personal branding</span>
 <h1>We scale your business from research to sales and bring you qualified leads in 50 days <b>or you don’t pay.</b></h1>
 <p class="sub"><span class="hi hero-sub-line">Burned out on stupid contracts? You can cancel whenever you want. Just 30% of</span><span class="hi hero-sub-line">revenue is enough to grow your personal brand and bring qualified leads.</span></p>
 <div class="youtube-player"><iframe src=${"https://www.youtube-nocookie.com/embed/9gq9Q7ienRA?playsinline=1&rel=0&modestbranding=1&origin="+encodeURIComponent(window.location.origin)} title="The Boring Leads VSL" loading="eager" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen=${true}/></div><button class="btn" onClick=${quiz}>LETS FIX YOUR BUSINESS</button></div></section>
 <section class="light c"><div class="w"><h2>How I Built My Startup From Scratch to Profitable in 90 Days</h2><p class="sub"><span class="hi">Without me being involved all the time.</span></p>
 <div class="youtube-player" style=${{margin:"30px auto",maxWidth:800}}><video src="https://www.levloxstudent.com/uploads/videos/levloxproofvsl.mp4" poster="/startup-assets/startup-story-thumb.jpg" controls playsInline preload="metadata" style=${{display:"block",width:"100%",height:"100%",objectFit:"cover"}}/></div></div></section>
 <section class="hl c" id="start"><div class="w"><h2>Let me show your biggest constraint on your business</h2><button class="here" type="button" onClick=${quiz}>▼ START HERE</button>
 <p class="sub">Take a 2 min quiz and know your constraint</p><p class="fine" style=${{color:"#2b2b2b",marginTop:18}}>Four questions · One personalized result · Four educational videos</p></div></section>
 <${Process}/>
 <${StartupShowcase}/>
 <${Scale} p=${p} up=${up} onSubmitted=${submitScale}/>
 <${Footer} home=${home} quiz=${quiz}/></div>`;
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`);
