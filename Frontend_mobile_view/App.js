import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { CameraView, useCameraPermissions } from "expo-camera";
import io from "socket.io-client";

const SERVER_URL = "http://YOUR_PC_IP:5000"; // e.g., http://192.168.1.10:5000
const socket = io(SERVER_URL);

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("login"); // login | profile | chats | chat | qr
  const [loginMode, setLoginMode] = useState("phone");

  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [name, setName] = useState("");
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [foundUser, setFoundUser] = useState(null);

  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    (async () => {
      const savedToken = await SecureStore.getItemAsync("token");
      const savedUser = await SecureStore.getItemAsync("user");
      if (savedToken && savedUser) {
        const u = JSON.parse(savedUser);
        setToken(savedToken);
        setUser(u);
        setScreen(u.isProfileComplete ? "chats" : "profile");
        socket.emit("register_user", u._id);
      }
    })();
  }, []);

  useEffect(() => {
    socket.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });
    return () => socket.off("receive_message");
  }, []);

  const sendOtp = async () => {
    const endpoint = loginMode === "phone" ? "/api/auth/send-otp" : "/api/auth/send-email-otp";
    const body = loginMode === "phone" ? { phone } : { username, email };
    const res = await fetch(`${SERVER_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    Alert.alert("OTP Sent", `Dev OTP: ${data.devOtp}`);
    setOtpSent(true);
  };

  const verifyOtp = async () => {
    const endpoint = loginMode === "phone" ? "/api/auth/verify-otp" : "/api/auth/verify-email-otp";
    const body = loginMode === "phone" ? { phone, otp } : { email, otp };
    const res = await fetch(`${SERVER_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (data.token) {
      await SecureStore.setItemAsync("token", data.token);
      await SecureStore.setItemAsync("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      socket.emit("register_user", data.user._id);
      setScreen(data.user.isProfileComplete ? "chats" : "profile");
    } else {
      Alert.alert("Error", data.message);
    }
  };

  const saveProfile = async () => {
    const res = await fetch(`${SERVER_URL}/api/users/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, profilePicPrivacy: "everyone" }),
    });
    const data = await res.json();
    setUser(data.user);
    await SecureStore.setItemAsync("user", JSON.stringify(data.user));
    setScreen("chats");
    loadChats();
  };

  const loadChats = async () => {
    const res = await fetch(`${SERVER_URL}/api/chats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setChats(data.chats || []);
  };

  const handleQRScan = ({ data }) => {
    socket.emit("authorize_qr", { sessionId: data, token, user });
    Alert.alert("Success", "Web device linked successfully!");
    setScreen("chats");
  };

  if (screen === "login") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>ChatApp Login</Text>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setLoginMode("phone")} style={styles.tab}>
            <Text>Phone OTP</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setLoginMode("email")} style={styles.tab}>
            <Text>Username/Email</Text>
          </TouchableOpacity>
        </View>
        {loginMode === "phone" ? (
          <TextInput style={styles.input} placeholder="Phone number" value={phone} onChangeText={setPhone} />
        ) : (
          <>
            <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} />
            <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} />
          </>
        )}
        {otpSent && (
          <TextInput style={styles.input} placeholder="6-digit OTP" value={otp} onChangeText={setOtp} />
        )}
        <TouchableOpacity style={styles.btn} onPress={otpSent ? verifyOtp : sendOtp}>
          <Text style={styles.btnText}>{otpSent ? "Verify & Login" : "Send OTP"}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (screen === "profile") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Setup Profile</Text>
        <TextInput style={styles.input} placeholder="Display Name" value={name} onChangeText={setName} />
        <TouchableOpacity style={styles.btn} onPress={saveProfile}>
          <Text style={styles.btnText}>Continue to Chats</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (screen === "qr") {
    if (!permission?.granted) {
      return (
        <SafeAreaView style={styles.container}>
          <TouchableOpacity style={styles.btn} onPress={requestPermission}>
            <Text style={styles.btnText}>Allow Camera for QR Scan</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }
    return (
      <CameraView
        style={{ flex: 1 }}
        onBarcodeScanned={handleQRScan}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.title}>Chats ({user?.name})</Text>
        <TouchableOpacity style={styles.tab} onPress={() => setScreen("qr")}>
          <Text>Link Web QR</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={chats}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            onPress={() => {
              setActiveChat(item);
              setScreen("chat");
            }}
          >
            <Text style={{ fontWeight: "bold" }}>{item.otherUser?.name}</Text>
            <Text style={{ color: "#666" }}>{item.lastMessage}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  tab: { padding: 10, backgroundColor: "#e8e8e8", borderRadius: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, borderRadius: 6, marginBottom: 10 },
  btn: { backgroundColor: "#25D366", padding: 12, borderRadius: 6, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "bold" },
  chatItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: "#eee" },
});