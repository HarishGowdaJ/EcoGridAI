import { useState, useEffect } from "react";
import { profileAPI, Profile } from "@/services/api";

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await profileAPI.get();
      setProfile(res.data || null);
    } catch (err: any) {
      setError(err.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    try {
      const res = await profileAPI.update(updates);
      setProfile(res.data || null);
      return res;
    } catch (err: any) {
      throw new Error(err.message || "Failed to update profile");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return { profile, loading, error, updateProfile };
}
