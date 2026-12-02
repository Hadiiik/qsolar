// app/main/account/page.tsx
import { cookies } from "next/headers";
import { decodeJWT } from "@/server/jwt";
import { AccountClient } from "./AccountClient";

export default function AccountPage() {
  const cookieStore = cookies();
  const token = cookieStore.get("jwt")?.value;

  let userName = "زائر";
  let activationCode = "";

  if (token) {
    try {
      const payload = decodeJWT(token);
      if (payload && typeof payload === "object") {
        const accountPayload = payload as typeof payload & {
          accountName?: string;
          code?: string;
        };
        userName = accountPayload.accountName || "مهندس";
        activationCode = accountPayload.code || "";
      }
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <AccountClient
      userName={userName}
      activationCode={activationCode}
    />
  );
}
