"use client";

import { useRouter } from "next/navigation";
import { api } from "@/components/client-api";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-button"
      onClick={async () => {
        await api("/api/auth/logout", "POST");
        router.push("/");
        router.refresh();
      }}
    >
      Keluar
    </button>
  );
}
