# Personal Cloud Notebook

A clean, minimalist personal cloud notebook web application built with **Vue 3**, **Vite**, **Tailwind CSS**, **Lucide Icons**, and **Firebase** (Authentication + Cloud Firestore with offline persistence).

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase project credentials:
   ```bash
   cp .env.example .env
   ```
   - `VITE_ALLOWED_UID` (optional): Restricts UI access to your personal Firebase Auth UID.

3. **Run locally:**
   ```bash
   npm run dev
   ```

## Build & Deploy

1. **Build for production:**
   ```bash
   npm run build
   ```

2. **Deploy to Firebase Hosting & Firestore Rules:**
   Update `YOUR_PERSONAL_UID` in `firestore.rules` with your Firebase Auth UID, then run:
   ```bash
   firebase deploy
   ```
