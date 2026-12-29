# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

# Hemoltak Admin Dashboard

Standalone React + Vite application for the Hemoltak administration portal.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite and use `/admin/login` for the admin sign-in screen.

## Build

```bash
npm run build
```

The main platform lives in `../hemola-frontend` and no longer bundles admin routes.

## Admin two-step sign-in

The admin portal supports authenticator-app TOTP enrollment and sign-in. TOTP
must be enabled for the Firebase Authentication project. After an admin enrolls,
the backend team sets `users/{uid}.mfaRequired`; the client never changes that
flag. Admins with the flag set must enroll before using the dashboard and enter
an authenticator code at subsequent sign-ins.

The Firebase Authentication Emulator does not emulate TOTP MFA, so a complete
authenticator enrollment/sign-in cycle must be tested in a dedicated
Identity Platform test project.
