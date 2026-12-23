// Deterministic, local evidence review. Not a fraud classifier.
export function reviewMessage(input) {
  const {text,source="other",expectedDomain=""}=input||{};
  const result={source: ["sms","email","chat","other"].includes(source)?source:"other",level:"limited",category:"General message",signals:[],links:[],steps:[],modelEligible:false};
  const add=(id,title,excerpt,why,weight)=>{if(!result.signals.some(s=>s.id===id))result.signals.push({id,title,excerpt:String(excerpt).slice(0,160),why,weight});};
  if(typeof text!=="string"||!text.trim()||text.length>16000){add("invalid","Message needed","Paste 1–16,000 characters.","The review requires a message within the input limit.",0);return result;}
  const normalized=text.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g,"");
  const body=normalized.replace(/^\s*(from|reply-to|subject|to|date):[^\r\n]*$/gim,(line)=>/^subject:/i.test(line.trim())?line:"");
  const detect=(id,title,re,why,weight)=>{const m=body.match(re);if(m)add(id,title,m[0],why,weight);};
  const categories=[
    ["Employment",/\b(job|recruiter|recruitment|hiring|interview|salary|employment|work from home|remote work|remote job)\b/i],
    ["Delivery",/\b(parcel|package|delivery|redelivery|courier|shipping|customs)\b/i],
    ["Education",/\b(scholarship|university|admission|tuition|student aid|financial aid)\b/i],
    ["Investment",/\b(invest|investment|crypto|forex|trading|guaranteed returns|double your money)\b/i],
    ["Marketplace",/\b(buyer|seller|marketplace|listing|off platform|escrow|purchase)\b/i],
    ["Personal contacts",/\b(new number|hi mom|hi dad|hey mum|family emergency|love you|relationship)\b/i],
    ["Government or tax",/\b(tax|government|immigration|police|court|fine|immigration|visa)\b/i],
    ["Banking or payment",/\b(bank|banking|transaction|card|wire|wallet|payment app)\b/i],
    ["Account support",/\b(account|password|login|verification code|otp|security alert|support)\b/i],
    ["Prize or reward",/\b(prize|lottery|won|winner|giveaway|gift)\b/i]
  ];
  result.category=categories.find(([,re])=>re.test(body))?.[0]||"General message";
  const code=/\b(?:otp|one[- ]time (?:code|password)|verification code|security code|pin(?: number)?|password|passcode|recovery code|seed phrase|card number|cvv)\b|او ٹی پی|اوٹیپی|پاس ورڈ|تصدیقی کوڈ/i;
  const ask=/\b(?:send|share|reply(?: with)?|provide|tell|enter|submit|confirm|give|forward|bhej(?: do|en)?|bata(?: do|en)?|share karo|send karo)\b|بھیجیں|بھیجو|بتائیں|دیں|شیئر کریں/i;
  const protective=/\b(?:do not|don't|never|must not)\s+(?:share|send|provide|give|forward|tell|reply(?: with)?|enter)\b/gi;
  const requestBody=body.replace(protective,"[protective notice]");
  const codeMatch=requestBody.match(code);
  const askMatch=requestBody.match(ask);
  if(codeMatch&&askMatch)add("credential","Request for access or private details",`${askMatch[0]} … ${codeMatch[0]}`,"Never send secrets to someone who contacted you. Verify independently before entering credentials.",4);
  detect("payment","Payment or transfer requested",/\b(?:pay|send money|transfer money|wire funds|deposit funds|gift card|bank transfer|crypto payment|payment required|fee required|fee of|redelivery fee|pay karo|paise bhej|paisa bhej)\b|رقم بھیجیں|ادائیگی کریں/i,"Check the recipient, amount and reason via a trusted channel before paying.",2);
  detect("pressure","Time pressure or threats",/\b(?:urgent|immediately|act now|final notice|last chance|within \d+|will be suspended|account (?:will be )?(?:closed|locked|blocked)|today only|legal action|arrest|jaldi|band ho jayega)\b|فوری|اکاؤنٹ بند/i,"Pressure makes independent verification harder. Pause instead of rushing.",1);
  detect("advanceFee","Upfront fee for an offer",/\b(?:registration|processing|activation|release|application|training|security|redelivery|refundable|advance|upfront)\s+(?:fee|deposit|payment)\b/i,"Check whether the offer and fee are listed by the organization through a trusted channel.",3);
  detect("reward","Unexpected offer or reward",/\b(?:congratulations|you(?:'ve| have) won|you were selected|selected for|claim your|winner|lottery|free prize)\b/i,"Confirm the offer through a known official source; a reward is not proof of legitimacy.",1);
  detect("secrecy","Secrecy or isolation",/\b(?:keep (?:this|it) secret|do not tell|don't tell|keep this confidential|tell no one|only between us)\b/i,"Verify with someone you know before responding to an unusual private request.",2);
  detect("impersonation","Changed contact details",/\b(?:new number|changed my number|lost my phone|new phone number|temporary number|use this new account|new bank details)\b/i,"Call the person or organization using a number you previously trusted.",3);
  detect("investmentPromise","Guaranteed investment promise",/\b(?:guaranteed returns?|risk[- ]free investment|no risk|double your money|guaranteed profit)\b/i,"Do not rely on promises. Independently check the organization and any applicable regulatory records.",3);
  detect("offPlatform","Request to move off-platform",/\b(?:move off platform|off-platform|outside the platform|pay outside|contact me on telegram|complete payment outside)\b/i,"Use the marketplace's own messaging and payment protections.",3);
  detect("remoteAccess","Remote access or software request",/\b(?:install (?:anydesk|teamviewer|remote access|an app|this app)|remote access to your|share your screen|allow screen sharing)\b/i,"Do not grant access or install software at an unsolicited request.",4);
  detect("sensitiveFile","Unexpected attachment or document request",/\b(?:enable macros|enable content|download the attachment|open attached invoice|upload your passport|send (?:your )?(?:passport|identity card|cnic))\b/i,"Confirm the sender and request before opening files or sharing identity documents.",2);
  const domainOf=(value)=>{
    if(typeof value!=="string")return "";
    const m=value.match(/@([a-z0-9.-]+\.[a-z]{2,63})(?=[>\s,;]|$)/i);
    return m?m[1].toLowerCase().replace(/\.$/,""):"";
  };
  const cleanExpected=(typeof expectedDomain==="string"?expectedDomain:"").trim().toLowerCase().replace(/\.$/,"");
  const validDomain=/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  const isWithin=(domain,expected)=>domain===expected||domain.endsWith("."+expected);
  if(cleanExpected&&!validDomain.test(cleanExpected)){add("invalidExpected","Expected domain is invalid","Enter a hostname only, e.g. example.org.","The domain comparison was skipped.",0);}
  const from=domainOf(normalized.match(/^\s*from:\s*([^\r\n]+)$/im)?.[1]||"");
  const reply=domainOf(normalized.match(/^\s*reply-to:\s*([^\r\n]+)$/im)?.[1]||"");
  if(from&&reply&&from!==reply)add("replyMismatch","From and Reply-To domains differ",`${from} → ${reply}`,"Different reply domains sometimes occur legitimately; confirm where replies really go.",2);
  if(from&&cleanExpected&&validDomain.test(cleanExpected)&&!isWithin(from,cleanExpected))add("senderMismatch","Sender differs from expected domain",`${from} ≠ ${cleanExpected}`,"The pasted sender address is outside the independently supplied domain. Addresses themselves can be forged.",3);
  const deobfuscated=normalized.replace(/\bhxxps?:\/\//gi,m=>m.toLowerCase().startsWith("hxxps")?"https://":"http://").replace(/\[\s*\.\s*\]|\(\s*dot\s*\)/gi,".");
  if(deobfuscated!==normalized)add("linkObfuscation","Obfuscated address","Defanged or modified URL syntax","This syntax can hide an address or prevent accidental clicks. Check it without opening it.",2);
  const found=deobfuscated.match(/https?:\/\/[^\s<>"']+|\bwww\.[^\s<>"']+/gi)||[];
  const bare=deobfuscated.match(/(?<![@\w./-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|org|net|edu|gov|io|co|uk|pk|app|info|xyz|site|online|link|shop|me|dev|example)(?:\/[^\s<>"']*)?/gi)||[];
  const seen=new Set();
  for(const raw of [...found,...bare].slice(0,36)){
    try{
      const candidate=raw.replace(/[.,;!?)\]]+$/,"");
      const u=new URL(/^https?:\/\//i.test(candidate)?candidate:"https://"+candidate);
      const host=u.hostname.toLowerCase().replace(/\.$/,"");
      if(seen.has(host)||result.links.length>=12)continue;
      seen.add(host);
      const flags=[];
      if(/^http:\/\//i.test(candidate))flags.push("Unencrypted HTTP");
      if(host.includes("xn--"))flags.push("Internationalized hostname");
      if(/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)||host.startsWith("["))flags.push("IP address");
      if(u.username||u.password)flags.push("Embedded user information");
      if(["bit.ly","tinyurl.com","t.co","is.gd","cutt.ly","rb.gy","shorturl.at"].includes(host))flags.push("Shortened URL");
      if(cleanExpected&&validDomain.test(cleanExpected)&&!isWithin(host,cleanExpected))flags.push("Outside expected domain");
      if(host.split(".").length>5)flags.push("Unusually deep hostname");
      result.links.push({host,flags});
      if(flags.length)add("linkStructure","Link structure deserves review",`${host}: ${flags.join(", ")}`,"A structural warning is not a reputation check. Find the official website yourself.",2);
    }catch{/* Unparseable text remains inert. */}
  }
  const nonLatin=/[\u0400-\u052f\u0600-\u06ff\u0900-\u097f\u4e00-\u9fff]/.test(body);
  const enough=(body.match(/[a-z0-9]{2,}/gi)||[]).length>=4;
  result.modelEligible=result.source==="sms"&&!nonLatin&&enough&&normalized.length<=1500;
  const weight=result.signals.reduce((s,r)=>s+r.weight,0);
  const critical=result.signals.some(s=>["credential","remoteAccess"].includes(s.id));
  result.level=critical||weight>=5||(result.signals.some(s=>s.id==="secrecy")&&result.signals.some(s=>s.id==="payment"))?"high":weight>0?"review":nonLatin||!enough?"limited":"low";
  if(result.signals.some(s=>s.id==="invalidExpected")&&weight===0)result.level="limited";
  result.signals.sort((a,b)=>b.weight-a.weight);
  const categorySteps={
    "Employment":"Find the employer's independently verified careers page and confirm the position with its recruiting team.",
    "Delivery":"Open the carrier's app or type its official address yourself and check the tracking record.",
    "Education":"Use the university or scholarship provider's official admissions or financial-aid office.",
    "Investment":"Check the provider independently and consult the appropriate regulator before sending money.",
    "Marketplace":"Open your existing marketplace account and verify the transaction in its own records.",
    "Personal contacts":"Call the contact using their previously saved number, not the new number in the message.",
    "Government or tax":"Use the government agency's official portal or publicly listed contact.",
    "Banking or payment":"Open your bank's existing app or call the number on your card, not the number in the message.",
    "Account support":"Open the service yourself from a saved bookmark or official app and check for account alerts.",
    "Prize or reward":"Confirm the promotion through the organizer's independently sourced official website.",
    "General message":"Use a contact or official app you already trust to confirm the exact request."
  };
  result.steps=["Pause. Do not click, pay, install software or share private codes while unsure.",categorySteps[result.category], "If the request is unexpected or cannot be confirmed, stop responding and report it using the platform's official reporting tools."];
  return result;
}
