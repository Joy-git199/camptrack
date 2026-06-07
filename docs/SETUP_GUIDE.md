# CampTrack Setup Guide

## 1. Install tools

Install Node.js LTS, then install Firebase CLI:

```bash
npm install -g firebase-tools
```

## 2. Open the project

```bash
cd camptrack
npm install
```

## 3. Create Firebase project

1. Go to Firebase Console.
2. Create/select your project.
3. Enable Authentication > Email/Password.
4. Create Firestore Database.
5. Enable Storage.
6. Add a Web App in Firebase project settings.
7. Copy the web config values.


""" // Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBfS2kZMqNqRbglPSWnFqLhjDlVt4HwG50",
  authDomain: "camptrack-68fa4.firebaseapp.com",
  projectId: "camptrack-68fa4",
  storageBucket: "camptrack-68fa4.firebasestorage.app",
  messagingSenderId: "550891951991",
  appId: "1:550891951991:web:fd595f492ed35ec8a07372",
  measurementId: "G-ZKB7G9BEX1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);"""
## 4. Add Firebase keys

Copy `.env.example` to `.env` and fill your Firebase values:

```bash
cp .env.example .env
```

## 5. Run locally

```bash
npm run dev
```

Open the local link shown in the terminal.

## 6. First login

Create the first account as `Camp Director`.

Important: In a real production setup you should manually verify the first director in Firestore if needed, then only the director verifies other users.

## 7. Deploy Firestore and Storage rules

Login to Firebase:

```bash
firebase login
firebase init
```

When asked, select Hosting, Firestore and Storage. Use existing project. Keep `dist` as public folder for hosting.

Then deploy rules:

```bash
firebase deploy --only firestore:rules,storage
```

## 8. Build and deploy the PWA

```bash
npm run build
firebase deploy --only hosting
```

## 9. Install as web app

### iPhone
Open the hosted website in Safari > Share > Add to Home Screen.

### Windows PC
Open the hosted website in Chrome/Edge > Install app icon in address bar, or menu > Apps > Install this site as an app.

## 10. Camp day offline use

Before camp day, the receptionist should open the camp page while internet is available. Firestore offline cache keeps the loaded list available. Ticks made offline will sync when internet returns.
