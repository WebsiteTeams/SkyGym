import { cookies } from "next/headers";
import { handle, ok } from "@/lib/api";
import { SESSION_COOKIE } from "@/config/constants";

export const POST = handle(async () => {
  (await cookies()).delete(SESSION_COOKIE);
  return ok({ loggedOut: true });
});
