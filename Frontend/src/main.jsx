import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, ArrowRight, Check, CheckCheck, CheckCircle2, ChevronDown, LockKeyhole, MessageCircle, MoreHorizontal, Paperclip, Phone, Plus, Search, Send, Settings, ShieldCheck, Smile, UserRound, Video, X } from "lucide-react";
import "./style.css";

const countries = [
  { name: "Pakistan", code: "+92", flag: "🇵🇰" }, { name: "United States", code: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧" }, { name: "India", code: "+91", flag: "🇮🇳" },
  { name: "United Arab Emirates", code: "+971", flag: "🇦🇪" }, { name: "Saudi Arabia", code: "+966", flag: "🇸🇦" },
  { name: "Canada", code: "+1", flag: "🇨🇦" }, { name: "Australia", code: "+61", flag: "🇦🇺" }
];
const initialChats = [
  { id: 1, name: "Ayesha Khan", avatar: "AK", color: "lavender", preview: "That sounds great! See you soon.", time: "9:42 AM", unread: 2, online: true, messages: [{ from:"them", text:"Hey! How are you doing?", time:"9:34 AM" }, { from:"me", text:"I'm good, thanks! How about you?", time:"9:37 AM" }, { from:"them", text:"Doing well 😊 Are we still on for today?", time:"9:40 AM" }, { from:"me", text:"Absolutely. Looking forward to it!", time:"9:41 AM" }, { from:"them", text:"That sounds great! See you soon.", time:"9:42 AM" }] },
  { id: 2, name: "Design Team", avatar: "DT", color: "peach", preview: "Omar: Shared the new mockups", time: "8:56 AM", unread: 0, online: false, messages: [{from:"them",text:"Omar shared the new mockups.",time:"8:56 AM"}] },
  { id: 3, name: "Hamza Ali", avatar: "HA", color: "mint", preview: "Thanks for the update!", time: "Yesterday", unread: 0, online: true, messages: [{from:"them",text:"Thanks for the update!",time:"Yesterday"}] },
  { id: 4, name: "Sara Ahmed", avatar: "SA", color: "blue", preview: "Send me the link when you can", time: "Yesterday", unread: 0, online: false, messages: [{from:"them",text:"Send me the link when you can",time:"Yesterday"}] }
];

function App() {
  const [screen, setScreen] = useState("welcome");
  const [mode, setMode] = useState("signup");
  const [method, setMethod] = useState("phone");
  const [country, setCountry] = useState(countries[0]);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [otp, setOtp] = useState("");
  const [otpTarget, setOtpTarget] = useState("phone");
  const [verifiedPhone, setVerifiedPhone] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeChat, setActiveChat] = useState(1);
  const [chats, setChats] = useState(initialChats);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const fullPhone = `${country.code} ${phone}`;
  const selectedChat = chats.find(c => c.id === activeChat) || chats[0];
  const filteredChats = useMemo(() => chats.filter(c => c.name.toLowerCase().includes(search.toLowerCase())), [chats, search]);

  function startAuth(nextMode) {
    setMode(nextMode); setMethod("phone"); setNotice(""); setOtp(""); setScreen("auth");
  }
  function sendCode(target) {
    if (target === "phone" && phone.replace(/\D/g, "").length < 7) return setNotice("Enter a valid phone number to continue.");
    if (target === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setNotice("Enter a valid email address to continue.");
    setOtpTarget(target); setOtp(""); setNotice("Demo mode: use verification code 123456."); setScreen("otp");
  }
  function verifyCode() {
    if (otp !== "123456") return setNotice("That code is incorrect. Try 123456 in this demo.");
    if (otpTarget === "phone") setVerifiedPhone(true); else setVerifiedEmail(true);
    setNotice("");
    if (mode === "signup" && otpTarget === "phone" && email && !verifiedEmail) {
      setScreen("emailVerify");
    } else if (mode === "signup" && otpTarget === "email" && !verifiedPhone) {
      setScreen("auth");
    } else {
      setScreen("chat");
    }
  }
  function submitSignup() {
    if (!name.trim()) return setNotice("Please enter your name.");
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return setNotice("Username must be 3–20 characters (letters, numbers, underscore).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setNotice("Enter a valid email address.");
    if (phone.replace(/\D/g, "").length < 7) return setNotice("Enter your phone number.");
    setNotice(""); sendCode("phone");
  }
  function submitLogin() {
    if (!email.trim() && !phone.trim() && !username.trim()) return setNotice("Enter your username, email or phone number.");
    setNotice("Demo login: enter the demo verification code.");
    setOtpTarget("email"); setScreen("otp"); setOtp("");
  }
  function sendMessage(e) {
    e.preventDefault();
    if (!message.trim()) return;
    const now = new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
    setChats(prev => prev.map(c => c.id === activeChat ? {...c, preview:message, time:"Now", messages:[...c.messages,{from:"me",text:message,time:now}]} : c));
    setMessage("");
  }

  if (screen === "chat") return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><MessageCircle size={21}/></div><span>chatwave</span><button className="icon-btn push"><MoreHorizontal/></button></div>
      <div className="profile-row"><div className="avatar user-avatar">{(name || "You").slice(0,1).toUpperCase()}</div><div className="profile-copy"><b>{name || "Your account"}</b><small>@{username || "yourname"}</small></div><button className="icon-btn"><Settings size={18}/></button></div>
      <div className="side-heading"><span>MESSAGES</span><button className="icon-btn"><Plus size={18}/></button></div>
      <div className="searchbox"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search conversations"/></div>
      <div className="chat-list">{filteredChats.map(c=><button key={c.id} onClick={()=>setActiveChat(c.id)} className={`chat-preview ${activeChat===c.id?"selected":""}`}><div className={`avatar ${c.color}`}>{c.avatar}{c.online&&<i/>}</div><div className="chat-preview-copy"><div className="chat-preview-top"><b>{c.name}</b><small>{c.time}</small></div><div className="chat-preview-bottom"><span>{c.preview}</span>{c.unread>0&&<em>{c.unread}</em>}</div></div></button>)}</div>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={16}/><span>Your chats are private</span></div><button onClick={()=>setScreen("welcome")} className="logout"><ArrowLeft size={16}/> Log out</button></div>
    </aside>
    <main className="conversation">
      <header className="conversation-header"><div className={`avatar ${selectedChat.color}`}>{selectedChat.avatar}{selectedChat.online&&<i/>}</div><div className="conversation-person"><b>{selectedChat.name}</b><small>{selectedChat.online?"Active now":"Last seen recently"}</small></div><div className="header-actions"><button className="icon-btn"><Phone/></button><button className="icon-btn"><Video/></button><button className="icon-btn"><Search/></button><button className="icon-btn"><MoreHorizontal/></button></div></header>
      <div className="message-area"><div className="date-pill">TODAY</div><div className="encryption-note"><LockKeyhole size={13}/> Messages are private and secure in this demo.</div>
        {selectedChat.messages.map((m,i)=><div key={i} className={`message-row ${m.from==="me"?"mine":""}`}><div className="bubble">{m.text}<div className="message-meta">{m.time} {m.from==="me"&&<CheckCheck size={14}/>}</div></div></div>)}
      </div>
      <form className="composer" onSubmit={sendMessage}><button type="button" className="icon-btn"><Plus/></button><button type="button" className="icon-btn"><Paperclip/></button><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write a message..."/><button type="button" className="icon-btn"><Smile/></button><button className="send-btn" type="submit"><Send size={18}/></button></form>
    </main>
    <aside className="right-panel"><div className="right-top"><span>CONTACT INFO</span><button className="icon-btn"><X/></button></div><div className={`large-avatar ${selectedChat.color}`}>{selectedChat.avatar}</div><h3>{selectedChat.name}</h3><p>{selectedChat.online?"Active now":"Chatwave member"}</p><div className="contact-actions"><button><MessageCircle/>Message</button><button><Phone/>Call</button></div><div className="info-block"><span>ABOUT</span><p>Hey there! I'm using Chatwave.</p></div><div className="info-block"><span>MEDIA, LINKS AND DOCS</span><p>No shared media yet</p></div></aside>
  </div>;

  return <div className="auth-page"><div className="auth-decoration decor-one"/><div className="auth-decoration decor-two"/>
    <div className="auth-top"><div className="brand"><div className="brand-mark"><MessageCircle size={21}/></div><span>chatwave</span></div><span className="top-caption">A little closer, wherever you are.</span></div>
    <div className="auth-layout"><section className="hero-copy"><div className="eyebrow"><span/> YOUR PEOPLE. YOUR SPACE.</div><h1>Good conversations<br/>start <span>right here.</span></h1><p>A calmer place to catch up, share moments, and stay close to the people who matter.</p><div className="hero-points"><div><div className="point-icon"><LockKeyhole/></div><span><b>Private by design</b><small>Your conversations belong to you.</small></span></div><div><div className="point-icon"><MessageCircle/></div><span><b>Simple, seamless chat</b><small>Everything you need, nothing you don't.</small></span></div></div><div className="hero-art"><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="art-chat"><div className="art-dot"/>Hey, good to hear from you!<div className="art-time">9:41 AM <CheckCheck size={13}/></div></div><div className="art-chat art-chat-two">Likewise! 😊</div><div className="art-avatar">A</div><div className="art-avatar art-avatar-two">M</div></div></section>
    <section className="auth-card">
      {screen==="welcome" ? <><div className="card-icon"><MessageCircle/></div><div className="card-kicker">WELCOME TO CHATWAVE</div><h2>Make room for<br/>better conversations.</h2><p className="card-desc">Join your people or pick up right where you left off.</p><button className="primary-btn" onClick={()=>startAuth("signup")}>Create an account <ArrowRight size={18}/></button><button className="secondary-btn" onClick={()=>startAuth("login")}>Log in to your account</button><div className="card-foot"><ShieldCheck size={15}/> Secure verification · Always connected</div></>
      : <><button className="back-btn" onClick={()=>setScreen("welcome")}><ArrowLeft size={16}/> Back</button><div className="card-kicker">{mode==="signup"?"GET STARTED":"WELCOME BACK"}</div><h2>{mode==="signup"?"Create your account":"Good to see you again."}</h2><p className="card-desc">{mode==="signup"?"A couple of details and you'll be chatting in no time.":"Enter your account details to continue securely."}</p>
        <div className="mode-switch"><button className={mode==="signup"?"active":""} onClick={()=>{setMode("signup");setNotice("")}}>Sign up</button><button className={mode==="login"?"active":""} onClick={()=>{setMode("login");setNotice("")}}>Log in</button></div>
        {mode==="signup"? <div className="form-stack">
          <label>YOUR NAME<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Alex Morgan"/></label>
          <label>USERNAME<div className="username-input"><span>@</span><input value={username} onChange={e=>setUsername(e.target.value.replace(/^@/,""))} placeholder="choose_a_username"/></div><small className="field-hint">Your @ is added automatically. 3–20 characters.</small></label>
          <label>EMAIL ADDRESS<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label>PHONE NUMBER<div className="phone-row"><div className="country-wrap"><button className="country-select" onClick={()=>setCountryOpen(!countryOpen)} type="button"><span>{country.flag}</span>{country.code}<ChevronDown size={14}/></button>{countryOpen&&<div className="country-menu">{countries.map(c=><button type="button" key={c.name} onClick={()=>{setCountry(c);setCountryOpen(false)}}>{c.flag} {c.name} <b>{c.code}</b></button>)}</div>}</div><input value={phone} onChange={e=>setPhone(e.target.value.replace(/[^\d\s()-]/g,""))} placeholder="Enter phone number" inputMode="tel"/></div></label>
          <button className="primary-btn" onClick={submitSignup}>Continue to verification <ArrowRight size={18}/></button>
        </div> : <div className="form-stack">
          <label>USERNAME, EMAIL OR PHONE<input value={username || email || phone} onChange={e=>{setUsername(e.target.value);setEmail("");setPhone("");}} placeholder="@username, email or phone"/></label>
          <button className="primary-btn" onClick={submitLogin}>Continue <ArrowRight size={18}/></button>
          <div className="or-line"><span>SECURE SIGN IN</span></div><p className="login-note">We'll send a one-time verification code to the contact method linked to your account.</p>
        </div>}
        {notice&&<div className="notice">{notice}</div>}
        <div className="card-foot"><ShieldCheck size={15}/> Your information is protected</div>
      </>}
    </section></div>
    <div className="auth-bottom"><span>© 2026 Chatwave</span><span>Made for meaningful connections</span><span>Privacy · Terms</span></div>
    {screen==="otp"&&<div className="modal-backdrop"><div className="otp-modal"><button className="modal-close" onClick={()=>setScreen("auth")}><X/></button><div className="otp-icon"><ShieldCheck/></div><div className="card-kicker">IDENTITY CHECK</div><h2>Check your {otpTarget==="phone"?"phone":"email"}.</h2><p>Enter the 6-digit code we sent to <b>{otpTarget==="phone"?fullPhone:(email||"your email address")}</b>.</p><div className="otp-input-wrap"><input autoFocus maxLength={6} inputMode="numeric" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="······"/></div><div className="demo-hint">Demo verification code: <b>123456</b></div>{notice&&<div className="notice">{notice}</div>}<button className="primary-btn" onClick={verifyCode}>Verify code <ArrowRight size={18}/></button><button className="resend" onClick={()=>setNotice("A new demo code is ready: 123456.")}>Didn't receive a code? <b>Resend</b></button></div></div>}
    {screen==="emailVerify"&&<div className="modal-backdrop"><div className="otp-modal"><button className="modal-close" onClick={()=>setScreen("auth")}><X/></button><div className="otp-icon"><CheckCircle2/></div><div className="card-kicker">ONE MORE STEP</div><h2>Verify your email.</h2><p>We need to confirm your email address <b>{email}</b> too.</p><input className="email-code-input" value={otp} maxLength={6} inputMode="numeric" onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="Enter 6-digit code"/><div className="demo-hint">Demo verification code: <b>123456</b></div>{notice&&<div className="notice">{notice}</div>}<button className="primary-btn" onClick={()=>{if(otp==="123456"){setVerifiedEmail(true);setScreen("chat");setNotice("")}else setNotice("Incorrect code. Use 123456 in this demo.")}}>Verify email & finish <Check size={18}/></button></div></div>}
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
