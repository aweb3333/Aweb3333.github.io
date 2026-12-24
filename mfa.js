// التحقق بخطوتين بتطبيق المصادقة (TOTP)
import {multiFactor,getMultiFactorResolver,TotpMultiFactorGenerator as T,sendEmailVerification} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// بعد كلمة المرور: إذا الحساب محمي نطلبو الكود
export async function solve(auth,err){
  if(!err||err.code!=="auth/multi-factor-auth-required")throw err;
  const r=getMultiFactorResolver(auth,err),h=r.hints.find(x=>x.factorId===T.FACTOR_ID);
  const code=prompt("اكتب الكود (6 أرقام) من تطبيق Authenticator");
  if(!h||!code)throw {code:"auth/invalid-verification-code"};
  return r.resolveSignIn(T.assertionForSignIn(h.uid,code.replace(/\D/g,"")));
}

export function mfaUI(auth,box){
  const u=auth.currentUser;box.textContent="";
  if(!u)return;
  const add=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;box.appendChild(e);return e};
  const msg=()=>add("div","msg err");
  const fail=(m,e)=>{m.textContent=e.code==="auth/requires-recent-login"?"اخرج وادخل من جديد وعاود.":e.code==="auth/operation-not-allowed"?"الميزة مازالت ما تفعّلتش في Firebase.":e.code==="auth/invalid-verification-code"?"الكود غالط.":"ما نجحتش ("+(e.code||"خطأ")+")"};
  const on=multiFactor(u).enrolledFactors;
  if(on.length){
    add("div","hint","✓ التحقق بخطوتين مفعّل");
    const b=add("button","btn alt","إيقاف التحقق بخطوتين"),m=msg();
    b.onclick=async()=>{if(!confirm("توقف التحقق بخطوتين؟"))return;try{await multiFactor(u).unenroll(on[0]);mfaUI(auth,box)}catch(e){fail(m,e)}};
    return;
  }
  if(!u.emailVerified){
    add("div","hint","لازم تأكد إيميلك قبل. بعد ما تحل الرابط اخرج وادخل من جديد.");
    const b=add("button","btn alt","ابعثلي رابط التأكيد"),m=msg();
    b.onclick=async()=>{try{await sendEmailVerification(u);m.textContent="✓ تبعث. ثبّت في Spam زادا."}catch(e){fail(m,e)}};
    return;
  }
  const b=add("button","btn","🔐 فعّل التحقق بخطوتين"),m=msg();
  b.onclick=async()=>{
    try{
      const s=await T.generateSecret(await multiFactor(u).getSession());
      b.hidden=true;
      add("div","hint","1. ثبّت تطبيق Google Authenticator. 2. اضغط الزر باش يتزاد الحساب فيه. 3. اكتب الكود الي يعطيهولك.");
      const a=add("a","btn alt","➕ زيدو في Authenticator");a.href=s.generateQrCodeUrl(u.email,"Fidelity");
      add("div","hint","ولا اكتب هذا المفتاح في التطبيق. خبّيه في بلاصة آمنة، بيه ترجع لحسابك كان ضاع التليفون:");
      const k=add("input");k.readOnly=true;k.dir="ltr";k.value=s.secretKey;
      const i=add("input");i.inputMode="numeric";i.maxLength=6;i.placeholder="الكود 6 أرقام";
      const ok=add("button","btn ok","تأكيد"),m2=msg();
      ok.onclick=async()=>{try{await multiFactor(u).enroll(T.assertionForEnrollment(s,i.value.replace(/\D/g,"")),"Authenticator");mfaUI(auth,box)}catch(e){fail(m2,e)}};
    }catch(e){fail(m,e)}
  };
}
