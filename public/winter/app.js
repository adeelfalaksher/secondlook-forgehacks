import { reviewMessage } from "./review.js";
import { infer } from "../engine.js";
const $=id=>document.getElementById(id);
const input=$("message"), expected=$("expected"), report=$("result");
const empty=report.firstElementChild.cloneNode(true);
let current=null, model=null, modelState="loading", importVersion=0;
const samples=[
["Scholarship","email","From: awards@scholarship.example\nReply-To: fee@other.example\nSubject: Scholarship award\n\nCongratulations, you have been selected for a scholarship. Pay a processing fee today and keep this confidential."],
["Fake recruiter","email","From: careers@jobs.example\nSubject: Remote job\n\nYou have been selected for a remote job! Pay the registration fee before the interview."],
["Delivery","sms","Final notice: Your parcel delivery failed. Pay a redelivery fee at http://192.0.2.4/parcel."],
["Account access","sms","Urgent: reply with your OTP and password now to restore access."],
["Family contact","chat","Hi mom, new number. Please transfer money to this account."],
["Marketplace","chat","Buyer here. Move off platform and send a gift card payment."],
["Investment","chat","Guaranteed returns with no risk. Invest in crypto and double your money."],
["Everyday message","chat","Hey, our study group is meeting in the library tomorrow at 3."],
["Urdu / Roman Urdu","chat","Apna OTP bhej do, account band ho jayega."]
];
const element=(tag,txt,cls)=>{
  const el=document.createElement(tag);
  if(txt!==undefined)el.textContent=txt;
  if(cls)el.className=cls;
  return el;
};
function source(){return document.querySelector('input[name="source"]:checked').value;}
function setSource(value){const el=document.querySelector('input[name="source"][value="'+value+'"]');if(el)el.checked=true;}
function clearReport(){current=null;report.replaceChildren(empty.cloneNode(true));$("copy").disabled=true;$("copy-status").textContent="";}
function changed(){importVersion++;$("count").textContent=input.value.length.toLocaleString()+" / 16,000";$("error").textContent="";clearReport();}
function selectView(id){
  if(!["workspace","guide","privacy"].includes(id))return;
  document.querySelectorAll(".view").forEach(el=>el.hidden=el.id!==id);
  document.querySelectorAll(".nav").forEach(el=>{const active=el.dataset.view===id;el.classList.toggle("active",active);if(active)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});
  window.scrollTo({top:0,behavior:"instant"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>selectView(b.dataset.view)));
input.addEventListener("input",changed);
expected.addEventListener("input",changed);
document.querySelectorAll('input[name="source"]').forEach(el=>el.addEventListener("change",changed));
$("clear").addEventListener("click",()=>{input.value="";expected.value="";$("file").value="";changed();input.focus();});
for(const [label,s,text] of samples){
  const b=element("button",label);b.type="button";
  b.addEventListener("click",()=>{setSource(s);expected.value="";input.value=text;$("file").value="";changed();input.focus();});
  $("examples").append(b);
}
$("file").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";
 if(!file)return;
 const version=++importVersion;
 if(!/\.txt$/i.test(file.name)||file.size>64000){$("error").textContent="Choose a plain .txt file smaller than 64 KB.";return;}
 try{
  const value=await file.text();
  if(version!==importVersion)return;
  if(value.length>16000||value.includes("\u0000")||!value.trim()){$("error").textContent="Choose a non-empty plain text file with at most 16,000 characters.";return;}
  input.value=value;changed();input.focus();
 }catch{if(version===importVersion)$("error").textContent="This file could not be read.";}
});
const verdicts={
 high:["High-priority review","The configured checks found a combination of cues or a sensitive request. Pause and verify before acting."],
 review:["Review suggested","Some observable cues deserve attention. They may also occur in legitimate messages."],
 low:["No configured warning signs","Fewer cues were found. This does not verify the sender or establish safety."],
 limited:["Limited context","There is not enough supported context for a reliable review. Verify the request independently."]
};
function renderModel(r,text){
 const d=element("details",undefined,"ml");d.append(element("summary","Historical SMS model"));
 if(!r.modelEligible){d.append(element("p","Not shown for this source or language. The original model was evaluated only on historical English SMS."));
 }else if(!model){d.append(element("p",modelState==="loading"?"Model loading. Evidence review is available now; repeat after loading for model details.":"Model unavailable. Independent local checks still work."));
 }else{
  try{
   const p=infer(text,model);
   if(p.tokenCount<4||p.coverage<.3||!Number.isFinite(p.probability)){d.append(element("p","Not enough familiar SMS vocabulary for this model. No score is shown."));}
   else{d.append(element("p","Historical SMS spam-pattern score: "+(p.probability*100).toFixed(1)+"%. This is not a scam probability or identity check."));if(p.evidence.length)d.append(element("p","Positive model terms: "+p.evidence.map(x=>x.phrase).join(", ")+". These terms do not prove malicious intent."));}
  }catch{d.append(element("p","The model could not process this text. The evidence review remains available."));}
 }
 return d;
}
function render(r,text){
 report.replaceChildren();
 const [title,explanation]=verdicts[r.level];
 const box=element("div",undefined,"verdict "+r.level);
 box.append(element("p",r.category,"tag"),element("h3",title),element("p",explanation));
 report.append(box);
 report.append(element("h3","Observable evidence ("+r.signals.length+")","subhead"));
 if(!r.signals.length)report.append(element("p","No configured cues found. Unknown and indirect scams can still be missed.","muted"));
 for(const s of r.signals){
  const row=element("div",undefined,"evidence");
  row.append(element("h4",s.title),element("mark",s.excerpt),element("p",s.why));report.append(row);
 }
 if(r.links.length){
  report.append(element("h3","Link structure · never opened","subhead"));
  for(const l of r.links){const row=element("div",undefined,"link-item");row.append(element("strong",l.host.replace(/\./g,"[.]")),element("p",l.flags.length?l.flags.join(" · "):"No configured structural warning. Not verified."));report.append(row);}
 }
 const plan=element("div",undefined,"plan");
 const steps=element("ol");r.steps.forEach(s=>steps.append(element("li",s)));
 plan.append(element("h3","What to do next"),steps);report.append(plan,renderModel(r,text));
 $("copy").disabled=false;
 if(window.matchMedia("(max-width:760px)").matches)report.scrollIntoView({block:"start",behavior:"instant"});
}
input.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter"){e.preventDefault();$("review").click();}});
$("review").addEventListener("click",()=>{
 const text=input.value;
 if(!text.trim()){$("error").textContent="Add a message before reviewing.";input.focus();return;}
 if(text.length>16000){$("error").textContent="Use at most 16,000 characters.";return;}
 if(expected.value.trim()&&!/^(?=.{1,254}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i.test(expected.value.trim())){$("error").textContent="Enter a hostname, e.g. example.org, or leave the optional field empty.";expected.closest("details").open=true;expected.focus();return;}
 $("error").textContent="";
 const r=reviewMessage({text,source:source(),expectedDomain:expected.value});
 current=r;render(r,text);
});
$("copy").addEventListener("click",async()=>{
 if(!current)return;
 const r=current;const summary=["Siftmark review",verdicts[r.level][0],"Category: "+r.category,"Evidence types: "+(r.signals.map(s=>s.title).join("; ")||"None configured"),"Verification steps:",...r.steps,"This is not a fraud verdict or sender authentication. Original text, excerpts and domains are omitted."].join("\n");
 try{await navigator.clipboard.writeText(summary);if(current===r)$("copy-status").textContent="Summary copied. No message excerpts or domains included.";}catch{if(current===r)$("copy-status").textContent="Clipboard unavailable in this browser.";}
});
fetch("/model.json",{credentials:"same-origin",referrerPolicy:"no-referrer"}).then(r=>{if(!r.ok)throw Error("load");return r.json();}).then(m=>{
 if(!m.vocabulary||!Array.isArray(m.weights)||!Array.isArray(m.idf)||!Number.isFinite(m.intercept))throw Error("model");
 model=m;modelState="ready";
}).catch(()=>{modelState="failed";});
