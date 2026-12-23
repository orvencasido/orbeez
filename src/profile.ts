import { db } from "./data";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";

const defaults = {
  full_name: "",
  learning_focus: "",
  daily_minutes: 30,
  session_minutes: 25,
  onboarded: false,
  daily_email: false,
  reminder_hour: 9,
  reminder_zone: "",
};
export type Profile = typeof defaults;
const storage = "orbeez.demo.profile";
const fields = Object.keys(defaults).join(",");
export function useProfile(id: string) {
  const client = useQueryClient(),
    queryKey = ["profile", id];
  const profile = useQuery({
    queryKey,
    queryFn: async (): Promise<Profile> => {
      if (!db)
        return (
          JSON.parse(localStorage.getItem(storage) || "null") ?? {
            ...defaults,
            full_name: "Orven",
            onboarded: true,
          }
        );
      const { data, error } = await db
        .from("profiles")
        .select(fields)
        .eq("user_id", id)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as Profile | null) ?? defaults;
    },
  });
  const update = useMutation({
    mutationFn: async (p: Profile) => {
      if (!db) {
        localStorage.setItem(storage, JSON.stringify(p));
        return p;
      }
      const { error } = await db
        .from("profiles")
        .upsert({ ...p, user_id: id }, { onConflict: "user_id" })
        .select("user_id")
        .single();
      if (error) throw error;
      return p;
    },
    onSuccess: (p) => client.setQueryData(queryKey, p),
  });
  return { profile, update };
}
