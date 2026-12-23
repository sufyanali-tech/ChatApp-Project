import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import io from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";
import { v4 as uuidv4 } from "uuid";

const API = "http://localhost:5000/api";
const socket = io("http://localhost:5000");

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [loginMode, setLoginMode] = useState("qr"); // qr | phone | email
  const [qrSession] = useState(uuidv4());

  // Auth states
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  // Profile states
  const [name, setName] = useState("");
  const [profilePic, setProfilePic] = useState("");
  const [privacy, setPrivacy] = useState("everyone");

  // Chat states
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [foundUser, setFoundUser] = useState(null);
  const [searchMsg, setSearchMsg] = useState("");

  // Call states
  const [incomingCall, setIncomingCall] = useState(null);
  const [inCall, setInCall] = useState(false);
  const localVideoRef = useRef(null);

  useEffect(() => {
    if (!token) {
      socket.emit("join_qr_room", qrSession);
      socket.on("qr_authenticated", ({ token: t, user: u }) => {
        saveSession(t, u);
      });
      return () => socket.off("qr_authenticated");
    }
  }, [token, qrSession]);

  useEffect(() => {
    if (token && user) {
      socket.emit("register_user", user._id);
      loadChats();

      socket.on("receive_message", (msg) => {
        setMessages((prev) =>
          activeChat && msg.conversationId === activeChat._id ? [...prev, msg] : prev
        );
        loadChats();
      });

      socket.on("incoming_call", (data) => setIncomingCall(data));
      socket.on("call_ended", () => setInCall(false));

      return () => {
        socket.off("receive_message");
        socket.off("incoming_call");
        socket.off("call_ended");
      };
    }
  }, [token, user, activeChat]);

  const saveSession = (t, u) => {
    localStorage.setItem("token", t);
    localStorage.setItem("user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const loadChats = async () => {
    const res = await axios.get(`${API}/chats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setChats(res.data.chats);
  };

  const sendOtp = async () => {
    if (loginMode === "phone") {
      const res = await axios.post(`${API}/auth/send-otp`, { phone });
      alert(`Dev OTP: ${res.data.devOtp}`);
    } else {
      const res = await axios.post(`${API}/auth/send-email-otp`, { username, email });
      alert(`Dev Email OTP: ${res.data.devOtp}`);
    }
    setOtpSent(true);
  };

  const verifyOtp = async () => {
    const url = loginMode === "phone" ? `${API}/auth/verify-otp` : `${API}/auth/verify-email-otp`;
    const body = loginMode === "phone" ? { phone, otp } : { email, otp };
    const res = await axios.post(url, body);
    saveSession(res.data.token, res.data.user);
  };

  const saveProfile = async () => {
    const res = await axios.post(
      `${API}/users/profile`,
      { name, profilePic, profilePicPrivacy: privacy },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    saveSession(token, res.data.user);
  };

  const searchContact = async () => {
    try {
      const res = await axios.get(`${API}/users/search?q=${searchQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFoundUser(res.data.user);
      setSearchMsg(res.data.message);
    } catch {
      setFoundUser(null);
      setSearchMsg("User not found");
    }
  };

  const startChat = async (recipient) => {
    const res = await axios.post(
      `${API}/chats`,
      { recipientId: recipient._id },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const chatObj = { _id: res.data.conversation._id, otherUser: recipient };
    setActiveChat(chatObj);
    loadMessages(chatObj._id);
    setFoundUser(null);
    setSearchMsg("");
    loadChats();
  };

  const loadMessages = async (convId) => {
    const res = await axios.get(`${API}/messages/${convId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setMessages(res.data.messages);
  };

  const sendMessage = () => {
    if (!text.trim() || !activeChat) return;
    socket.emit("send_message", {
      conversationId: activeChat._id,
      senderId: user._id,
      receiverId: activeChat.otherUser._id,
      text,
    });
    setText("");
  };

  const startCall = async (type) => {
    if (!activeChat) return;
    setInCall(true);
    socket.emit("call_user", {
      to: activeChat.otherUser._id,
      from: user._id,
      name: user.name,
      callType: type,
    });
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: type === "video",
    });
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
  };

  // -------- LOGIN SCREEN --------
  if (!token) {
    return (
      <div style={styles.centerBox}>
        <h2>WhatsApp Clone Web</h2>
        <div style={{ marginBottom: 15 }}>
          <button onClick={() => setLoginMode("qr")}>QR Link</button>{" "}
          <button onClick={() => setLoginMode("phone")}>Phone OTP</button>{" "}
          <button onClick={() => setLoginMode("email")}>Username + Email</button>
        </div>

        {loginMode === "qr" && (
          <div>
            <p>Mobile app → Linked Devices se ye QR scan karein:</p>
            <QRCodeSVG value={qrSession} size={200} />
          </div>
        )}

        {loginMode === "phone" && (
          <div>
            <input placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {otpSent && <input placeholder="6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />}
            <button onClick={otpSent ? verifyOtp : sendOtp}>
              {otpSent ? "Verify & Login" : "Send OTP"}
            </button>
          </div>
        )}

        {loginMode === "email" && (
          <div>
            <input placeholder="Unique Username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
            {otpSent && <input placeholder="6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />}
            <button onClick={otpSent ? verifyOtp : sendOtp}>
              {otpSent ? "Verify & Login" : "Send Email OTP"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // -------- PROFILE SETUP (New User Only) --------
  if (!user?.isProfileComplete) {
    return (
      <div style={styles.centerBox}>
        <h3>Complete Your Profile</h3>
        <input placeholder="Your Display Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Profile Pic URL (optional)" value={profilePic} onChange={(e) => setProfilePic(e.target.value)} />
        <select value={privacy} onChange={(e) => setPrivacy(e.target.value)}>
          <option value="everyone">Profile Pic: Everyone</option>
          <option value="nobody">Profile Pic: Nobody</option>
        </select>
        <button onClick={saveProfile}>Continue to Chats</button>
      </div>
    );
  }

  // -------- MAIN CHAT INTERFACE --------
  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: 320, borderRight: "1px solid #ddd", padding: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b>{user.name}</b>
          <button onClick={() => { localStorage.clear(); setToken(""); setUser(null); }}>Logout</button>
        </div>

        {/* New Contact Search */}
        <div style={{ marginTop: 12 }}>
          <input
            placeholder="Search phone or username"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: "70%" }}
          />
          <button onClick={searchContact}>Find</button>
          {searchMsg && <p style={{ fontSize: 12, color: foundUser ? "green" : "red" }}>{searchMsg}</p>}
          {foundUser && (
            <div style={{ padding: 8, background: "#e8f5e9", cursor: "pointer" }} onClick={() => startChat(foundUser)}>
              {foundUser.profilePic && <img src={foundUser.profilePic} width={30} style={{ borderRadius: "50%" }} alt="" />}
              <b> {foundUser.name}</b> — Click to chat
            </div>
          )}
        </div>

        <hr />
        {chats.map((c) => (
          <div
            key={c._id}
            onClick={() => { setActiveChat(c); loadMessages(c._id); }}
            style={{ padding: 10, borderBottom: "1px solid #eee", cursor: "pointer" }}
          >
            <b>{c.otherUser?.name}</b>
            <div style={{ fontSize: 12, color: "#666" }}>{c.lastMessage}</div>
          </div>
        ))}
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {activeChat ? (
          <>
            <div style={{ padding: 12, borderBottom: "1px solid #ddd", display: "flex", justifyContent: "space-between" }}>
              <b>{activeChat.otherUser?.name}</b>
              <div>
                <button onClick={() => startCall("voice")}>📞 Voice</button>{" "}
                <button onClick={() => startCall("video")}>🎥 Video</button>
              </div>
            </div>

            <div style={{ flex: 1, padding: 16, overflowY: "auto", background: "#f0f2f5" }}>
              {messages.map((m) => (
                <div
                  key={m._id}
                  style={{
                    textAlign: m.senderId === user._id ? "right" : "left",
                    margin: "8px 0",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      borderRadius: 10,
                      background: m.senderId === user._id ? "#d9fdd3" : "#fff",
                    }}
                  >
                    {m.text}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ padding: 10, display: "flex", gap: 8 }}>
              <input
                style={{ flex: 1, padding: 8 }}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Type a message..."
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          </>
        ) : (
          <div style={{ margin: "auto", color: "#888" }}>Select a chat or search a contact</div>
        )}
      </div>

      {/* Incoming Call Modal */}
      {incomingCall && (
        <div style={styles.modal}>
          <h4>Incoming {incomingCall.callType} call from {incomingCall.name}</h4>
          <button onClick={() => { socket.emit("answer_call", { to: incomingCall.from }); setIncomingCall(null); setInCall(true); }}>
            Accept
          </button>{" "}
          <button onClick={() => { socket.emit("end_call", { to: incomingCall.from }); setIncomingCall(null); }}>
            Reject
          </button>
        </div>
      )}

      {inCall && (
        <div style={styles.modal}>
          <video ref={localVideoRef} autoPlay muted style={{ width: 220, borderRadius: 8 }} />
          <div>
            <button onClick={() => { socket.emit("end_call", { to: activeChat?.otherUser?._id }); setInCall(false); }}>
              End Call
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  centerBox: { maxWidth: 380, margin: "80px auto", textAlign: "center", fontFamily: "sans-serif" },
  modal: { position: "fixed", bottom: 20, right: 20, background: "#fff", padding: 16, borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" },
};