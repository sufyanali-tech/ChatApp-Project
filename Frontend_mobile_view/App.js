import React, { useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import * as SecureStore from "expo-secure-store";

import PhoneLogin from "./src/screens/PhoneLogin";
import OTPVerification from "./src/screens/OTPVerification";
import { sendOTP, verifyOTP } from "./src/config/api";

export default function App() {
  const [screen, setScreen] = useState("phone");
  const [phoneNumber, setPhoneNumb er] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSendOTP = async (number) => {
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const result = await sendOTP(number);
      setPhoneNumber(number);
      setInfo(result.message || "Verification code sent.");
      setScreen("otp");
    } catch (err) {
      setError(err.message || "Could not send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const result = await verifyOTP(phoneNumber, otp);

      if (!result.token) {
        throw new Error("Server did not return an authentication token.");
      }

      await SecureStore.setItemAsync("chatapp_token", result.token);

      if (result.user) {
        await SecureStore.setItemAsync(
          "chatapp_user",
          JSON.stringify(result.user)
        );
      }

      setScreen("success");
      setInfo(result.message || "Your phone number has been verified.");
    } catch (err) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const result = await sendOTP(phoneNumber);
      setInfo(result.message || "A new verification code has been sent.");
    } catch (err) {
      setError(err.message || "Could not resend verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangeNumber = () => {
    setError("");
    setInfo("");
    setScreen("phone");
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("chatapp_token");
    await SecureStore.deleteItemAsync("chatapp_user");
    setPhoneNumber("");
    setError("");
    setInfo("");
    setScreen("phone");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.content}>
        {screen === "phone" && (
          <PhoneLogin
            onContinue={handleSendOTP}
            loading={loading}
            error={error}
          />
        )}

        {screen === "otp" && (
          <OTPVerification
            phoneNumber={phoneNumber}
            onVerify={handleVerifyOTP}
            onResend={handleResendOTP}
            onChangeNumber={handleChangeNumber}
            loading={loading}
            error={error}
            info={info}
          />
        )}

        {screen === "success" && (
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <Text style={styles.checkmark}>✓</Text>
            </View>

            <Text style={styles.successTitle}>You're verified!</Text>
            <Text style={styles.successText}>
              Your phone number {phoneNumber} has been verified successfully.
            </Text>
            <Text style={styles.successText}>
              Welcome to ChatApp.
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleLogout}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Log out</Text>
            </TouchableOpacity>
          </View>
        )}

        {!!info && screen === "phone" && (
          <Text style={styles.info}>{info}</Text>
        )}
      </View>

      <Text style={styles.footer}>ChatApp • Simple and secure messaging</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  successContainer: {
    alignItems: "center",
  },
  successIcon: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#E6F5EF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  checkmark: {
    color: "#087F5B",
    fontSize: 48,
    fontWeight: "700",
  },
  successTitle: {
    fontSize: 27,
    fontWeight: "700",
    color: "#172B25",
    marginBottom: 12,
  },
  successText: {
    fontSize: 15,
    lineHeight: 23,
    color: "#68756F",
    textAlign: "center",
    marginBottom: 8,
  },
  primaryButton: {
    width: "100%",
    height: 54,
    backgroundColor: "#087F5B",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  info: {
    color: "#087F5B",
    textAlign: "center",
    marginTop: 14,
  },
  footer: {
    textAlign: "center",
    color: "#9AA49F",
    fontSize: 12,
    paddingBottom: 14,
  },
});
