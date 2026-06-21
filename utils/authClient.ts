import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

// Dynamically use the pre-configured backend URL from app.json, with a local fallback
const backendUrl = Constants.expoConfig?.extra?.backendUrl ?? "http://localhost:3001";

console.log("[AuthClient] Initializing with backend URL:", backendUrl);

export const authClient = createAuthClient({
  baseURL: backendUrl,
  plugins: [
    expoClient({
      scheme: "zoomadiagram",
      storagePrefix: "zoomadiagram",
      storage: SecureStore,
    }),
  ],
});
