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
    bookId: issue.book?.id,
    bookTitle: issue.book?.title,
    bookAuthor: issue.book?.author,
    userId: issue.user?.id,
    userName: issue.user?.fullName,
    userEmail: issue.user?.email,
  };
}

export const issueApi = {
  getIssues: async (params) => unwrapPage(await client.get("/issues", { params }), normalizeIssue),
  getMyIssues: async () => unwrapList(await client.get("/issues/me"), normalizeIssue),
  issueBook: async (payload) => unwrap(await client.post("/issues", payload)),
  returnBook: async (issueId) => unwrap(await client.post(`/issues/${issueId}/return`)),
  getUserIssueHistory: async (userId) =>
    unwrapList(await client.get(`/users/${userId}/history`), normalizeIssue),
};
