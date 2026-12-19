# Chatwave frontend

A responsive React + Vite chat UI with a demo authentication flow.

## Run on Windows 11

1. Install Node.js LTS from https://nodejs.org/ (if it is not already installed).
2. Extract this ZIP and open the `chatwave-frontend` folder in VS Code.
3. Open the VS Code terminal and run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Included

- Sign up / log in selection
- Signup form with name, unique-style `@username` field, email, country selector and phone number
- Phone OTP screen and email verification screen
- Login screen with username/email/phone identifier
- Responsive chat interface with sample conversations and working local message composer
- Search conversations and switch between chats

## Important: OTP is a frontend demo only

Use `123456` as the demo verification code. This project does **not** send SMS or email, verify real phone ownership, create accounts, or store messages on a server. A browser-only frontend cannot securely send real OTPs. For production, connect a backend/auth provider (for example Firebase Authentication or a custom API) to:
- send SMS OTP to the selected E.164 phone number,
- send email verification codes or links,
- validate codes server-side, enforce expiry/rate limits, and prevent abuse,
- persist accounts, usernames and conversations in a database,
- issue secure sessions and protect chat APIs.

Do not treat the demo code or client-side checks as real authentication.
