"use client";

/* Sign in / create account with a phone number (one-time code) or email.
   Static mock until Dec 11: no SMS is sent, the code is shown on screen, no password is stored,
   and the account lives only in this browser (lib/account.ts). */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { useT } from "@/components/Dir";
import { AiTag } from "@/components/AiTag";
import { initials, readAccount, saveAccount, useAccount, validBdPhone, validEmail, type Account } from "@/lib/account";

const DEMO_CODE = "123456";
const toAscii = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
const cleanPhone = (s: string) => toAscii(s).replace(/\D/g, "").replace(/^880/, "").replace(/^0/, "").slice(0, 10);

export default function LoginPage() {
  return (
    <Phone tab="profile">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n } = useT();
  const { acc, ready } = useAccount();
  const router = useRouter();
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [done, setDone] = useState<Account | null>(null);

  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("mode");
    if (m === "signup") setMode("signup");
  }, []);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => router.push("/"), 1600);
    return () => clearTimeout(id);
  }, [done, router]);

  const finish = (a: Account) => { saveAccount(a); setDone(a); };

  if (done)
    return (
      <div className="fade-in" style={{ padding: "90px 24px", textAlign: "center" }}>
        <div className="av" style={{ width: 84, height: 84, fontSize: 32, margin: "0 auto 16px" }}>{initials(done.name)}</div>
        <div style={{ fontSize: 22, fontWeight: 800 }}>{t(`স্বাগতম, ${done.name}!`, `Welcome, ${done.name}!`)}</div>
        <div className="muted" style={{ marginTop: 6 }}>{t("হোমে নিয়ে যাচ্ছি…", "Taking you home…")}</div>
      </div>
    );

  if (ready && acc)
    return (
      <>
        <TopBack title={t("অ্যাকাউন্ট", "Account")} />
        <div className="card" style={{ textAlign: "center", padding: 24 }}>
          <div className="av" style={{ width: 72, height: 72, fontSize: 28, margin: "0 auto 12px" }}>{initials(acc.name)}</div>
          <b style={{ fontSize: 18 }}>{acc.name}</b>
          <div className="small muted">{acc.phone ? "+880 " + n(acc.phone) : acc.email}</div>
          <div className="small" style={{ color: "var(--g)", marginTop: 8 }}>{t("আপনি সাইন ইন করা আছেন", "You are signed in")}</div>
          <Link href="/settings/" className="btn g" style={{ marginTop: 16 }}><I n="settings" /> {t("সেটিংস ও প্রোফাইল", "Settings and profile")}</Link>
          <button className="btn o sm" style={{ marginTop: 8 }} onClick={() => saveAccount(null)}><I n="logout" size={16} /> {t("সাইন আউট", "Sign out")}</button>
        </div>
      </>
    );

  return (
    <>
      <TopBack title={mode === "signin" ? t("সাইন ইন", "Sign in") : t("অ্যাকাউন্ট খুলুন", "Create account")} />
      <div style={{ padding: "4px 18px 16px", textAlign: "center" }}>
        <div className="logo" style={{ width: 72, height: 72, margin: "0 auto 10px", borderRadius: 20 }}><img src="/logo-mark.png" alt="Sustho" /></div>
        <AiTag style={{ marginBottom: 8 }} />
        <div style={{ fontSize: 20, fontWeight: 800 }}>{mode === "signin" ? t("আবার স্বাগতম", "Welcome back") : t("সুস্থ তে যোগ দিন", "Join Sustho")}</div>
        <div className="small muted">{t("পরিবারের ওষুধ, রিপোর্ট ও ডাক্তার এক জায়গায়", "Your family's medicines, reports and doctors in one place")}</div>
      </div>

      <div className="auth-tabs" role="tablist">
        <button role="tab" aria-selected={method === "phone"} className={method === "phone" ? "on" : ""} onClick={() => setMethod("phone")}><I n="smartphone" size={16} /> {t("ফোন নম্বর", "Phone")}</button>
        <button role="tab" aria-selected={method === "email"} className={method === "email" ? "on" : ""} onClick={() => setMethod("email")}><I n="mail" size={16} /> {t("ইমেইল", "Email")}</button>
      </div>

      <div style={{ padding: "0 18px" }} key={method + mode}>
        {method === "phone" ? <PhoneFlow mode={mode} onDone={finish} /> : <EmailFlow mode={mode} onDone={finish} />}
      </div>

      <div style={{ textAlign: "center", padding: "14px 18px 6px", fontSize: 14 }}>
        {mode === "signin" ? t("অ্যাকাউন্ট নেই? ", "No account? ") : t("আগেই অ্যাকাউন্ট আছে? ", "Already have an account? ")}
        <button style={{ color: "var(--g)", fontWeight: 700, minHeight: 44 }} onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? t("অ্যাকাউন্ট খুলুন", "Create one") : t("সাইন ইন", "Sign in")}
        </button>
      </div>
      <div style={{ textAlign: "center" }}><Link href="/" className="small muted" style={{ display: "inline-block", padding: 12 }}>{t("এখন না, অ্যাকাউন্ট ছাড়াই চালিয়ে যান", "Not now, continue without an account")}</Link></div>
      <div className="demo-note" style={{ marginTop: 6 }}>
        <I n="lock" size={15} />
        <span>{t("ডেমো: কোনো তথ্য সার্ভারে যায় না, SMS যায় না, পাসওয়ার্ড সেভ হয় না। অ্যাকাউন্ট শুধু এই ফোনে থাকে।", "Demo: nothing is sent to a server, no SMS is sent and no password is saved. The account stays on this phone.")}</span>
      </div>
    </>
  );
}

function PhoneFlow({ mode, onDone }: { mode: "signin" | "signup"; onDone: (a: Account) => void }) {
  const { t, n } = useT();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [step, setStep] = useState<"enter" | "otp" | "name">("enter");
  const [err, setErr] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [wait, setWait] = useState(30);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const toast = useToast();

  useEffect(() => {
    if (step !== "otp" || wait <= 0) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [step, wait]);

  const send = () => {
    if (!validBdPhone(phone)) { setErr(t("সঠিক মোবাইল নম্বর দিন, যেমন ০১৭১২৩৪৫৬৭৮", "Enter a valid mobile number, e.g. 01712345678")); return; }
    if (mode === "signup" && name.trim().length < 2) { setErr(t("আপনার নাম লিখুন", "Enter your name")); return; }
    setErr(""); setStep("otp"); setWait(30); setCode(["", "", "", "", "", ""]);
    setTimeout(() => boxes.current[0]?.focus(), 50);
  };
  const setDigit = (i: number, v: string) => {
    const d = toAscii(v).replace(/\D/g, "");
    if (d.length > 1) { // pasted the whole code
      const arr = d.slice(0, 6).split("");
      setCode([...arr, ...Array(6 - arr.length).fill("")]);
      boxes.current[Math.min(5, arr.length)]?.focus();
      return;
    }
    const c = [...code]; c[i] = d; setCode(c);
    if (d && i < 5) boxes.current[i + 1]?.focus();
  };
  const verify = () => {
    if (code.join("") !== DEMO_CODE) { setErr(t("কোড মেলেনি, আবার চেষ্টা করুন", "The code does not match, try again")); return; }
    setErr("");
    const prev = readAccount();
    const known = prev && prev.phone === phone ? prev : null;
    const nm = name.trim() || known?.name || "";
    if (!nm) { setStep("name"); return; }
    onDone({ ...(known ?? {}), name: nm, phone, method: "phone", since: known?.since ?? Date.now() });
  };

  if (step === "name")
    return (
      <div className="fade-in">
        <div className="field">
          <label htmlFor="nm">{t("আপনার নাম", "Your name")}</label>
          <input id="nm" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("যেমন: তানভীর আহমেদ", "e.g. Tanvir Ahmed")} autoComplete="name" />
          {err && <div className="err">{err}</div>}
        </div>
        <button className="btn g" onClick={() => { if (name.trim().length < 2) { setErr(t("আপনার নাম লিখুন", "Enter your name")); return; } onDone({ name: name.trim(), phone, method: "phone", since: Date.now() }); }}>{t("শুরু করুন", "Get started")}</button>
      </div>
    );

  if (step === "otp")
    return (
      <div className="fade-in">
        <div style={{ fontSize: 14, marginBottom: 4 }}>{t(`+৮৮০ ${n(phone)} নম্বরে ৬ সংখ্যার কোড পাঠানো হয়েছে`, `We sent a 6-digit code to +880 ${phone}`)}</div>
        <div className="small" style={{ color: "var(--a)", marginBottom: 12 }}>{t(`ডেমো: আসল SMS যায় না। কোড দিন ${n(DEMO_CODE)}`, `Demo: no real SMS. Enter code ${DEMO_CODE}`)}</div>
        <div className="otp">
          {code.map((c, i) => (
            <input key={i} ref={(el) => { boxes.current[i] = el; }} value={c} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={t(`কোডের ${n(i + 1)} নম্বর সংখ্যা`, `Code digit ${i + 1}`)}
              onChange={(e) => setDigit(i, e.target.value)} onKeyDown={(e) => { if (e.key === "Backspace" && !c && i > 0) boxes.current[i - 1]?.focus(); }} />
          ))}
        </div>
        {err && <div className="err" style={{ color: "var(--r)", fontSize: 12.5, marginBottom: 10 }}>{err}</div>}
        <button className="btn g" disabled={code.join("").length < 6} style={{ opacity: code.join("").length < 6 ? 0.5 : 1 }} onClick={verify}><I n="check" /> {t("যাচাই করুন", "Verify")}</button>
        <div className="row" style={{ justifyContent: "space-between", marginTop: 10 }}>
          <button className="small" style={{ color: "var(--m)", minHeight: 44 }} onClick={() => setStep("enter")}>‹ {t("নম্বর বদলান", "Change number")}</button>
          <button className="small" disabled={wait > 0} style={{ color: wait > 0 ? "var(--m)" : "var(--g)", fontWeight: 700, minHeight: 44 }} onClick={() => { setWait(30); toast(t("নতুন কোড পাঠানো হয়েছে (ডেমো)", "New code sent (demo)")); }}>
            {wait > 0 ? t(`আবার পাঠান ${n(wait)} সেকেন্ডে`, `Resend in ${wait}s`) : t("আবার কোড পাঠান", "Resend code")}
          </button>
        </div>
      </div>
    );

  return (
    <div className="fade-in">
      {mode === "signup" && (
        <div className="field">
          <label htmlFor="nm">{t("আপনার নাম", "Your name")}</label>
          <input id="nm" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("যেমন: তানভীর আহমেদ", "e.g. Tanvir Ahmed")} autoComplete="name" />
        </div>
      )}
      <div className="field">
        <label htmlFor="ph">{t("মোবাইল নম্বর", "Mobile number")}</label>
        <div className="prefix">
          <span>+৮৮০</span>
          <input id="ph" value={n(phone)} onChange={(e) => setPhone(cleanPhone(e.target.value))} inputMode="tel" autoComplete="tel-national" placeholder={t("১৭XXXXXXXX", "17XXXXXXXX")} />
        </div>
        {err && <div className="err">{err}</div>}
      </div>
      <button className="btn g" onClick={send}><I n="smartphone" /> {t("কোড পাঠান", "Send code")}</button>
    </div>
  );
}

function EmailFlow({ mode, onDone }: { mode: "signin" | "signup"; onDone: (a: Account) => void }) {
  const { t } = useT();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const strength = Math.min(4, (pw.length >= 8 ? 1 : 0) + (/[A-Z]/.test(pw) ? 1 : 0) + (/\d/.test(pw) ? 1 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 1 : 0));
  const sLabel = [t("খুব দুর্বল", "Very weak"), t("দুর্বল", "Weak"), t("মোটামুটি", "Fair"), t("ভালো", "Good"), t("শক্ত", "Strong")][strength];

  const submit = () => {
    const e: Record<string, string> = {};
    if (mode === "signup" && name.trim().length < 2) e.name = t("আপনার নাম লিখুন", "Enter your name");
    if (!validEmail(email)) e.email = t("সঠিক ইমেইল দিন", "Enter a valid email");
    if (pw.length < 8) e.pw = t("পাসওয়ার্ড অন্তত ৮ অক্ষরের", "Password must be at least 8 characters");
    if (mode === "signup" && pw !== pw2) e.pw2 = t("দুটো পাসওয়ার্ড মেলেনি", "Passwords do not match");
    if (mode === "signup" && !agree) e.agree = t("শর্তে সম্মতি দিন", "Please accept the terms");
    setErr(e);
    if (Object.keys(e).length) return;
    const prev = readAccount();
    const known = prev && prev.email === email.trim().toLowerCase() ? prev : null;
    const nm = name.trim() || known?.name || email.split("@")[0];
    onDone({ ...(known ?? {}), name: nm, email: email.trim().toLowerCase(), method: "email", since: known?.since ?? Date.now() });
  };

  return (
    <div className="fade-in">
      {mode === "signup" && (
        <div className="field">
          <label htmlFor="nm">{t("আপনার নাম", "Your name")}</label>
          <input id="nm" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={t("যেমন: তানভীর আহমেদ", "e.g. Tanvir Ahmed")} />
          {err.name && <div className="err">{err.name}</div>}
        </div>
      )}
      <div className="field">
        <label htmlFor="em">{t("ইমেইল", "Email")}</label>
        <input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="name@example.com" />
        {err.email && <div className="err">{err.email}</div>}
      </div>
      <div className="field">
        <label htmlFor="pw">{t("পাসওয়ার্ড", "Password")}</label>
        <div style={{ position: "relative" }}>
          <input id="pw" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} style={{ paddingRight: 52 }} />
          <button onClick={() => setShow(!show)} aria-label={show ? t("পাসওয়ার্ড লুকান", "Hide password") : t("পাসওয়ার্ড দেখুন", "Show password")} style={{ position: "absolute", right: 2, top: 0, bottom: 0, width: 48, display: "grid", placeItems: "center", color: "var(--m)" }}>
            <I n={show ? "eyeoff" : "eye"} size={18} />
          </button>
        </div>
        {mode === "signup" && pw && (
          <div className="row" style={{ gap: 4, marginTop: 6 }}>
            {[0, 1, 2, 3].map((i) => <span key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i < strength ? (strength >= 3 ? "var(--g)" : "var(--a)") : "var(--s3)" }} />)}
            <span className="small muted" style={{ marginLeft: 6 }}>{sLabel}</span>
          </div>
        )}
        {err.pw && <div className="err">{err.pw}</div>}
      </div>
      {mode === "signup" ? (
        <>
          <div className="field">
            <label htmlFor="pw2">{t("আবার পাসওয়ার্ড", "Confirm password")}</label>
            <input id="pw2" type={show ? "text" : "password"} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
            {err.pw2 && <div className="err">{err.pw2}</div>}
          </div>
          <button className="check-row" style={{ borderBottom: "none", paddingTop: 0 }} onClick={() => setAgree(!agree)} aria-pressed={agree}>
            <span className={"box" + (agree ? " on" : "")}>{agree && <I n="check" size={14} stroke={3} />}</span>
            <span style={{ flex: 1, fontSize: 13 }}>{t("আমি শর্ত ও গোপনীয়তা নীতিতে সম্মত", "I agree to the terms and privacy policy")}</span>
          </button>
          {err.agree && <div className="err" style={{ color: "var(--r)", fontSize: 12, marginBottom: 8 }}>{err.agree}</div>}
        </>
      ) : (
        <div style={{ textAlign: "right", marginTop: -6, marginBottom: 8 }}>
          <button className="small" style={{ color: "var(--g)", minHeight: 44 }} onClick={() => toast(t("পাসওয়ার্ড রিসেট লিংক আসবে বিল্ড ফেজে", "Password reset links come in the build phase"))}>{t("পাসওয়ার্ড ভুলে গেছেন?", "Forgot password?")}</button>
        </div>
      )}
      <button className="btn g" onClick={submit}><I n={mode === "signup" ? "user" : "login"} /> {mode === "signup" ? t("অ্যাকাউন্ট খুলুন", "Create account") : t("সাইন ইন", "Sign in")}</button>
    </div>
  );
}
