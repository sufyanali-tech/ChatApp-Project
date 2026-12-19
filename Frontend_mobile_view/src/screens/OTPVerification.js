import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

export default function OTPVerification({
  phoneNumber,
  onVerify,
  onResend,
  onChangeNumber,
  loading,
  error,
  info,
}) {
  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setTimeout(() => {
      setSeconds((current) => current - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [seconds]);

  const handleVerify = () => {
    if (!/^\d{6}$/.test(otp)) return;
    onVerify(otp);
  };

  const handleResend = async () => {
    setOtp("");
    setSeconds(30);
    await onResend();
  };

  return (
    <View>
      <TouchableOpacity onPress={onChangeNumber} style={styles.back}>
        <Text style={styles.backText}>‹  Change phone number</Text>
      </TouchableOpacity>

      <View style={styles.logoWrap}>
        <View style={styles.logo}>
          <Text style={styles.logoLetter}>C</Text>
        </View>
      </View>

      <Text style={styles.title}>Verify your number</Text>
      <Text style={styles.subtitle}>
        Enter the 6-digit code sent to:
      </Text>
      <Text style={styles.phone}>{phoneNumber}</Text>

      <TextInput
        style={styles.otpInput}
        value={otp}
        onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="------"
        placeholderTextColor="#AAB4AF"
        textAlign="center"
        accessibilityLabel="Six digit verification code"
      />

      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!info && <Text style={styles.info}>{info}</Text>}

      <TouchableOpacity
        style={[
          styles.button,
          (loading || otp.length !== 6) && styles.buttonDisabled,
        ]}
        onPress={handleVerify}
        disabled={loading || otp.length !== 6}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Verify</Text>
        )}
      </TouchableOpacity>

      <View style={styles.resendWrap}>
        {seconds > 0 ? (
          <Text style={styles.timer}>
            Resend code in {seconds}s
          </Text>
        ) : (
          <TouchableOpacity onPress={handleResend} disabled={loading}>
            <Text style={styles.resendText}>Resend code</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    marginBottom: 25,
    alignSelf: "flex-start",
  },
  backText: {
    color: "#087F5B",
    fontSize: 15,
    fontWeight: "600",
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: 30,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "#087F5B",
    alignItems: "center",
    justifyContent: "center",
  },
  logoLetter: {
    color: "#FFFFFF",
    fontSize: 40,
    fontWeight: "800",
  },
  title: {
    color: "#172B25",
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    color: "#68756F",
    fontSize: 15,
    textAlign: "center",
  },
  phone: {
    color: "#087F5B",
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25,
  },
  otpInput: {
    height: 65,
    borderWidth: 1,
    borderColor: "#087F5B",
    borderRadius: 12,
    color: "#172B25",
    fontSize: 27,
    fontWeight: "700",
    letterSpacing: 12,
  },
  error: {
    color: "#C62828",
    fontSize: 13,
    marginTop: 12,
    textAlign: "center",
  },
  info: {
    color: "#087F5B",
    fontSize: 13,
    marginTop: 12,
    textAlign: "center",
  },
  button: {
    height: 54,
    backgroundColor: "#087F5B",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  resendWrap: {
    alignItems: "center",
    marginTop: 24,
    minHeight: 24,
  },
  timer: {
    color: "#89958F",
    fontSize: 14,
  },
  resendText: {
    color: "#087F5B",
    fontSize: 14,
    fontWeight: "700",
  },
});
