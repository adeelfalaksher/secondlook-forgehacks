import assert from "node:assert/strict";
import { reviewMessage } from "../public/winter/review.js";
const cases = [
  [
    "credential request",
    {
      "source": "sms",
      "text": "Urgent: reply with your OTP now to restore access."
    },
    "credential",
    "high"
  ],
  [
    "legitimate OTP alert",
    {
      "source": "sms",
      "text": "Your OTP is 123456. Do not share this code with anyone."
    },
    null,
    "low"
  ],
  [
    "job upfront fee",
    {
      "source": "email",
      "text": "Congratulations, you have been selected for a remote job. Pay the registration fee today."
    },
    "advanceFee",
    "high",
    "Employment"
  ],
  [
    "delivery",
    {
      "source": "sms",
      "text": "Your parcel delivery failed. Pay redelivery fee at http://192.0.2.4/parcel."
    },
    "payment",
    "high",
    "Delivery"
  ],
  [
    "reply-to mismatch",
    {
      "source": "email",
      "text": "From: support@bank.example\nReply-To: claims@other.example\nSubject: Update\n\nPlease check your account."
    },
    "replyMismatch",
    "review"
  ],
  [
    "expected domain boundary",
    {
      "source": "email",
      "text": "From: support@bank.example.evil.example\nSubject: Update\n\nPlease check your account.",
      "expectedDomain": "bank.example"
    },
    "senderMismatch",
    "review"
  ],
  [
    "subdomain allowed",
    {
      "source": "email",
      "text": "From: info@mail.bank.example\n\nYour statement is ready.",
      "expectedDomain": "bank.example"
    },
    null,
    "low"
  ],
  [
    "chat family impersonation",
    {
      "source": "chat",
      "text": "Hi mom, new number. Please transfer money to this account."
    },
    "impersonation",
    "high",
    "Personal contacts"
  ],
  [
    "investment",
    {
      "source": "chat",
      "text": "Guaranteed returns with no risk. Invest in crypto and double your money."
    },
    "investmentPromise",
    "review",
    "Investment"
  ],
  [
    "romance",
    {
      "source": "chat",
      "text": "I love you, keep this secret and send money for my emergency."
    },
    "secrecy",
    "high"
  ],
  [
    "Roman Urdu",
    {
      "source": "chat",
      "text": "Apna OTP bhej do, account band ho jayega."
    },
    "credential",
    "high"
  ],
  [
    "Urdu",
    {
      "source": "chat",
      "text": "اپنا او ٹی پی بھیجیں، اکاؤنٹ بند ہو جائے گا۔"
    },
    "credential",
    "high"
  ],
  [
    "shortener",
    {
      "source": "chat",
      "text": "Please see https://bit.ly/example"
    },
    "linkStructure",
    "review"
  ],
  [
    "userinfo lure",
    {
      "source": "email",
      "text": "Check https://bank.example@other.example/path"
    },
    "linkStructure",
    "review"
  ],
  [
    "defanged links",
    {
      "source": "other",
      "text": "Check hxxps://other[.]example/path"
    },
    "linkObfuscation",
    "review"
  ],
  [
    "no warning",
    {
      "source": "chat",
      "text": "Meet me at the library tomorrow afternoon."
    },
    null,
    "low"
  ],
  [
    "unknown text",
    {
      "source": "other",
      "text": "مرحبا كيف حالك"
    },
    null,
    "limited"
  ],
  [
    "bad domain field",
    {
      "source": "email",
      "text": "Hello",
      "expectedDomain": "https://bank.example/path"
    },
    "invalidExpected",
    "limited"
  ],
  [
    "empty rejected",
    {
      "source": "sms",
      "text": ""
    },
    "invalid",
    "limited"
  ],
  [
    "oversize rejected",
    {
      "source": "chat",
      "text": "a".repeat(16001)
    },
    "invalid",
    "limited"
  ],
  [
    "marketplace scam",
    {
      "source": "chat",
      "text": "Buyer here. Move off platform and send a gift card payment."
    },
    "offPlatform",
    "high",
    "Marketplace"
  ],
  [
    "remote access",
    {
      "source": "email",
      "text": "Install AnyDesk to let our support team fix your account."
    },
    "remoteAccess",
    "high"
  ]
];
for (const [name,input,signal,level,category] of cases) {
 const result=reviewMessage(input);
 assert.equal(result.level,level,name+" level");
 if(signal)assert.ok(result.signals.some(s=>s.id===signal),name+" expected signal "+signal);
 else assert.equal(result.signals.length,0,name+" unexpected signals");
 if(category)assert.equal(result.category,category,name+" category");
}
const injection=reviewMessage({source:"email",text:'<img src=x onerror=alert(1)> Please send your password.'});
assert.ok(injection.signals.some(s=>s.id==="credential"));
assert.ok(!reviewMessage({source:"email",text:"This is an English email about the meeting."}).modelEligible);
assert.ok(reviewMessage({source:"sms",text:"Your meeting starts tomorrow afternoon."}).modelEligible);
assert.ok(!reviewMessage({source:"sms",text:"اپنا او ٹی پی بھیجیں۔"}).modelEligible);
assert.equal(reviewMessage({source:"chat",text:"See www.example.org"}).links[0].host,"www.example.org");
assert.equal(reviewMessage({source:"email",text:"From: me@example.org\n\nHello there friend."}).links.length,0);
console.log("Winter review: "+(cases.length+6)+" synthetic checks passed");
