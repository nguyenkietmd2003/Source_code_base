import createClient from "openapi-fetch";
import { publicEnv } from "@/shared/config/env";
import type { paths } from "./schema";

export const apiClient = createClient<paths>({
  baseUrl: publicEnv.NEXT_PUBLIC_API_URL,
  credentials: "include",
});
