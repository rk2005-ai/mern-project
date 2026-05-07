import { ArrowLeftRight, Clock3, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { bookApi } from "../../api/bookApi";
import { issueApi } from "../../api/issueApi";
import { userApi } from "../../api/userApi";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency, formatDate } from "../../utils/format";
import IssueBookModal from "./IssueBookModal";

export default function IssuesPage() {
  const { isAdmin } = useAuth();
  const [issuesPage, setIssuesPage] = useState(null);
  const [myIssues, setMyIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [activeOnly, setActiveOnly] = useState("all");

  useEffect(() => {
    loadIssues();
  }, [activeOnly, isAdmin, page]);

  async function loadIssues(nextPage = page) {
    setLoading(true);
    try {
      if (isAdmin) {
        const [issuesResponse, usersResponse, booksResponse] = await Promise.all([
          issueApi.getIssues({
            activeOnly: activeOnly === "active" ? true : undefined,
            page: nextPage,
            size: 8,
            sortBy: "issueDate",
            sortDirection: "desc",
          }),
          userApi.getUsers({ page: 0, size: 100, sortBy: "createdAt", sortDirection: "desc" }),
          bookApi.getBooks({ page: 0, size: 100, sortBy: "createdAt", sortDirection: "desc" }),
        ]);

        setIssuesPage(issuesResponse);
        setUsers(usersResponse.content.filter((user) => user.active));
        setBooks(booksResponse.content.filter((book) => book.availableCopies > 0));
      } else {
        setMyIssues(await issueApi.getMyIssues());
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleIssueBook(payload) {
    setSubmitting(true);
    try {
      await issueApi.issueBook(payload);
      setModalOpen(false);
      await loadIssues();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturnBook(issueId) {
    await issueApi.returnBook(issueId);
    await loadIssues();
  }

  const issues = isAdmin ? issuesPage?.content || [] : myIssues;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Circulation"
        title="Issue & return"
        description="Track active loans, due dates, overdue items, and fine calculation from a single operational screen."
        actions={
          isAdmin ? (
            <div className="flex gap-3">
              <Select value={activeOnly} onChange={(event) => setActiveOnly(event.target.value)} className="min-w-40">
                <option value="all">All issues</option>
                <option value="active">Active only</option>
              </Select>
              <Button
                variant="secondary"
                className="gap-2"
                onClick={() => {
                  setModalOpen(true);
                }}
              >
                <Plus size={16} />
                Issue book
              </Button>
            </div>
          ) : null
        }
      />

      <div className="glass-panel overflow-hidden rounded-[2rem]">
        <div className="border-b border-slate-200/80 px-5 py-4">
          <p className="display-font text-2xl font-semibold text-slate-950">
            {isAdmin ? issuesPage?.totalElements || 0 : issues.length} issue records
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? "Admin view includes every borrow and return transaction in the system."
              : "Member view shows only the books associated with your account."}
          </p>
        </div>

        {loading ? (
          <div className="p-6">
            <Loader label="Loading issue records..." />
          </div>
        ) : issues.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No issue records yet"
              description="Once books are issued, they will appear here with due dates and return states."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200/70">
                <thead className="bg-slate-50/80 text-left text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                  <tr>
                    {isAdmin ? <th className="px-5 py-4">Member</th> : null}
                    <th className="px-5 py-4">Book</th>
                    <th className="px-5 py-4">Timeline</th>
                    <th className="px-5 py-4">Fine</th>
                    <th className="px-5 py-4">Status</th>
                    {isAdmin ? <th className="px-5 py-4 text-right">Actions</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 bg-white/85">
                  {issues.map((issue) => (
                    <tr key={issue.id}>
                      {isAdmin ? (
                        <td className="px-5 py-5">
                          <p className="font-semibold text-slate-950">{issue.userName}</p>
                          <p className="mt-1 text-sm text-slate-500">{issue.userEmail}</p>
                        </td>
                      ) : null}
                      <td className="px-5 py-5">
                        <p className="font-semibold text-slate-950">{issue.bookTitle}</p>
                        <p className="mt-1 text-sm text-slate-500">{issue.bookAuthor}</p>
                      </td>
                      <td className="px-5 py-5 text-sm text-slate-500">
                        <p>Issued: {formatDate(issue.issueDate)}</p>
                        <p className="mt-1">Due: {formatDate(issue.dueDate)}</p>
                        <p className="mt-1">Returned: {issue.returnedAt ? formatDate(issue.returnedAt) : "Pending"}</p>
                      </td>
                      <td className="px-5 py-5 text-sm font-semibold text-slate-900">{formatCurrency(issue.fineAmount)}</td>
                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                            issue.active
                              ? issue.overdue
                                ? "bg-orange-100 text-orange-700"
                                : "bg-teal-100 text-teal-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          <Clock3 size={14} />
                          {issue.active ? (issue.overdue ? "Overdue" : "Active") : "Returned"}
                        </span>
                      </td>
                      {isAdmin ? (
                        <td className="px-5 py-5">
                          <div className="flex justify-end">
                            {issue.active ? (
                              <Button className="gap-2" onClick={() => handleReturnBook(issue.id)}>
                                <ArrowLeftRight size={16} />
                                Return
                              </Button>
                            ) : (
                              <span className="text-sm text-slate-400">Closed</span>
                            )}
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {isAdmin ? (
              <Pagination
                page={issuesPage.page}
                totalPages={issuesPage.totalPages}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            ) : null}
          </>
        )}
      </div>

      <IssueBookModal
        open={modalOpen}
        users={users}
        books={books}
        onClose={() => setModalOpen(false)}
        onSubmit={handleIssueBook}
        submitting={submitting}
      />
    </div>
  );
}
