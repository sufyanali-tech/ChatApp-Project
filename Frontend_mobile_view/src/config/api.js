// IMPORTANT:
// Replace this address with your Windows computer's Wi-Fi IPv4 address.
// Example: http://192.168.1.5:5000
// Your Android phone and computer must be connected to the same Wi-Fi.

export const API_BASE_URL = "http://192.168.1.5:5000";

async function post(endpoint, body) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new Error(
      "Cannot connect to backend. Check API_BASE_URL, Wi-Fi and that your server is running."
    );
  }

  const responseText = await response.text();
  let data = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Backend returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status}).`
    );
  }

  return data;
}

export function sendOTP(phoneNumber) {
  return post("/api/auth/send-otp", { phoneNumber });
}

export function verifyOTP(phoneNumber, otp) {
  return post("/api/auth/verify-otp", { phoneNumber, otp });
}
