"use client";

let attempted = false;

/** Anonymous sign-in in the background. Never blocks and never throws. */
export async function signInQuietly(): Promise<void> {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (attempted || !config.apiKey) return;
  attempted = true;
  try {
    const [{ initializeApp, getApps }, { getAuth, signInAnonymously }] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
    ]);
    const app = getApps()[0] ?? initializeApp(config);
    await signInAnonymously(getAuth(app));
  } catch (error) {
    attempted = false;
    console.warn("Sign-in unavailable; using the local profile.", error);
  }
}
