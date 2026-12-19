# ChatApp Mobile — Expo React Native

A phone-number login and OTP verification frontend.

## Features

- Phone number entry (Pakistan +92 by default)
- Send OTP request to Node.js backend
- Six-digit OTP verification
- Resend OTP countdown
- Error and loading states
- JWT storage using Expo SecureStore
- Verified success screen

## 1. Install dependencies

From this project directory:

```bash
npm install
npx expo install expo-secure-store
```

If Expo reports dependency version mismatches, run:

```bash
npx expo install --fix
```

## 2. Configure backend address

Open `src/config/api.js` and replace:

```js
export const API_BASE_URL = "http://192.168.1.5:5000";
```

with your Windows computer's Wi-Fi IPv4 address.

Find it with:

```powershell
ipconfig
```

Use the IPv4 Address under your active Wi-Fi adapter.

The Android phone and Windows computer must be on the same Wi-Fi.
The backend must listen on `0.0.0.0` (not only `127.0.0.1`) and Windows
Firewall must allow inbound connections to port 5000.

## 3. Backend API contract

### POST /api/auth/send-otp

Request:

```json
{
  "phoneNumber": "+923001234567"
}
```

Successful response:

```json
{
  "message": "OTP sent successfully"
}
```

### POST /api/auth/verify-otp

Request:

```json
{
  "phoneNumber": "+923001234567",
  "otp": "123456"
}
```

Successful response:

```json
{
  "message": "Phone verified successfully",
  "token": "JWT_TOKEN",
  "user": {
    "phoneNumber": "+923001234567"
  }
}
```

The frontend requires a `token` in the verify response and stores it
using Expo SecureStore.

## 4. Start the app

```bash
npx expo start
```

Scan the QR code using Expo Go on your Android phone.

## Important security notes

- Real SMS delivery must be implemented by the backend using an SMS provider.
- Generate and verify OTPs on the server, never in the mobile app.
- Expire OTPs, rate-limit sending and verification attempts, and store OTP
  values securely (prefer a hash).
- Use HTTPS for production.
- Do not expose SMS provider secrets in this Expo project.
- This sample does not implement a country picker; the country calling code
  is editable and defaults to +92.
