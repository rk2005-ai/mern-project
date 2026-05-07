import client, { unwrap, unwrapList, unwrapPage } from "./client";

function normalizeIssue(issue) {
  return {
    id: issue.id,
    issueDate: issue.issueDate,
    dueDate: issue.dueDate,
    returnedAt: issue.returnedAt,
    fineAmount: issue.fineAmount,
    active: issue.active,
    overdue: issue.overdue,
    bookTitle: issue.book?.title,
    bookAuthor: issue.book?.author,
  };
}

export const userApi = {
  getUsers: async (params) => unwrapPage(await client.get("/users", { params })),
  updateUser: async (id, payload) => unwrap(await client.patch(`/users/${id}`, payload)),
  getBorrowingHistory: async (userId) =>
    unwrapList(await client.get(`/users/${userId}/history`), normalizeIssue),
  getCurrentUser: async () => unwrap(await client.get("/auth/me")),
};
