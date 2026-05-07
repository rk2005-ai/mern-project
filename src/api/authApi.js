import client, { unwrap } from "./client";

export const authApi = {
  login: async (payload) => unwrap(await client.post("/auth/login", payload)),
  register: async (payload) => unwrap(await client.post("/auth/register", payload)),
  getCurrentUser: async () => unwrap(await client.get("/auth/me")),
};
