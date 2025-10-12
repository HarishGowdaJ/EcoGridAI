import { getAuth, onAuthStateChanged } from "firebase/auth";

// 🌐 Backend Base URL
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// 🧩 Generic API Response Type
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

// 👤 Profile Data Type
export interface Profile {
  name: string;
  email: string;
  role: string;
  organization?: string;
  location?: string;
  capacity?: number;
  phone?: string;
  preferences?: {
    emailNotifications: boolean;
    weeklyReports: boolean;
    anomalyAlerts: boolean;
  };
}

// 🔐 Wait for Firebase auth to initialize and return ID token
const getAuthToken = async (): Promise<string> => {
  const auth = getAuth();

  // Wait for Firebase to restore session on reload
  if (!auth.currentUser) {
    await new Promise<void>((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        unsubscribe();
        if (user) resolve();
        else reject(new Error("User not authenticated"));
      });
    });
  }

  // Once user is ready, get token
  const token = await auth.currentUser!.getIdToken(true);
  return token;
};

// 🌍 Generic API handler with automatic token + redirect on 401/403
export async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const token = await getAuthToken();

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    // Handle unauthorized responses globally
    if (res.status === 401 || res.status === 403) {
      console.warn("Token expired or invalid — redirecting to login...");
      const auth = getAuth();
      await auth.signOut();
      window.location.href = "/auth"; // Redirect to login
      throw new Error("Session expired, redirecting to login...");
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "API request failed");

    return data;
  } catch (error: any) {
    console.error("API Error:", error);
    throw error;
  }
}

// 👤 Profile API methods
export const profileAPI = {
  get: () => apiCall<ApiResponse<Profile>>("/profile"),
  update: (profile: Partial<Profile>) =>
    apiCall<ApiResponse<Profile>>("/profile", {
      method: "PATCH",
      body: JSON.stringify(profile),
    }),
};
