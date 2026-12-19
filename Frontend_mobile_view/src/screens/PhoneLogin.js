import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

export default function PhoneLogin({ onContinue, loading, error }) {
  const [countryCode, setCountryCode] = useState("+92");
  const [phone, setPhone] = useState("");
  const [localError, setLocalError] = useState("");

  const handleContinue = () => {
    setLocalError("");

    const cleanedCode = countryCode.trim();
    const cleanedPhone = phone.replace(/\D/g, "");

    if (!/^\+[1-9]\d{0,3}$/.test(cleanedCode)) {
      setLocalError("Enter a valid country code, for example +92.");
      return;
    }

    // The country code is included. Remove a leading zero from local format.
    const normalizedPhone = cleanedPhone.replace(/^0+/, "");
    const fullNumber = `${cleanedCode}${normalizedPhone}`;

    if (!/^\+[1-9]\d{7,14}$/.test(fullNumber)) {
      setLocalError("Enter a valid phone number.");
      return;
    }

    onContinue(fullNumber);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.logoWrap}>
        <View style={styles.logo}>
          <Text style={styles.logoLetter}>C</Text>
        </View>
        <Text style={styles.brand}>ChatApp</Text>
      </View>

      <Text style={styles.title}>Welcome to ChatApp</Text>
      <Text style={styles.subtitle}>
        Enter your phone number. We'll send you a code to verify it's yours.
      </Text>

      <Text style={styles.label}>Phone number</Text>

      <View style={styles.phoneRow}>
        <TextInput
          style={styles.countryCode}
          value={countryCode}
          onChangeText={setCountryCode}
          keyboardType="phone-pad"
          maxLength={4}
          placeholder="+92"
          placeholderTextColor="#9AA49F"
          accessibilityLabel="Country calling code"
        />

        <TextInput
          style={styles.phoneInput}
          value={phone}
          onChangeText={(value) => {
            setPhone(value.replace(/[^\d]/g, ""));
            setLocalError("");
          }}
          keyboardType="phone-pad"
          maxLength={15}
          placeholder="3001234567"
          placeholderTextColor="#9AA49F"
          accessibilityLabel="Phone number"
          returnKeyType="done"
          onSubmitEditing={handleContinue}
        />
      </View>

      <Text style={styles.hint}>
        Example: +92 and 3001234567
      </Text>

      {!!(localError || error) && (
        <Text style={styles.error}>{localError || error}</Text>
      )}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleContinue}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.terms}>
        By continuing, you agree to receive an SMS verification code.
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  logoWrap: {
    alignItems: "center",
    marginBottom: 38,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 23,
    backgroundColor: "#087F5B",
    alignItems: "center",
    justifyContent: "center",
  },
  logoLetter: {
    color: "#FFFFFF",
    fontSize: 42,
    fontWeight: "800",
  },
  brand: {
    color: "#087F5B",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 10,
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
    lineHeight: 23,
    textAlign: "center",
    marginBottom: 30,
  },
  label: {
    color: "#263B33",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
  },
  phoneRow: {
    flexDirection: "row",
    gap: 10,
  },
  countryCode: {
    width: 86,
    height: 56,
    borderWidth: 1,
    borderColor: "#D8E0DC",
    borderRadius: 12,
    paddingHorizontal: 12,
    color: "#172B25",
    fontSize: 16,
  },
  phoneInput: {
    flex: 1,
    height: 56,
    borderWidth: 1,
    borderColor: "#D8E0DC",
    borderRadius: 12,
    paddingHorizontal: 14,
    color: "#172B25",
    fontSize: 16,
  },
  hint: {
    color: "#89958F",
    fontSize: 12,
    marginTop: 9,
    marginBottom: 8,
  },
  error: {
    color: "#C62828",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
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
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  terms: {
    color: "#9AA49F",
    textAlign: "center",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 18,
  },
});
