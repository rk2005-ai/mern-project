import client, { unwrap } from "./client";

export const dashboardApi = {
  getStats: async () => unwrap(await client.get("/dashboard/summary")),
};
