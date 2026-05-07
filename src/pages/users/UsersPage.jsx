import { History, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { userApi } from "../../api/userApi";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency, formatDate } from "../../utils/format";
import UserEditModal from "./UserEditModal";

export default function UsersPage() {
  const { user, refreshProfile } = useAuth();
  const [usersPage, setUsersPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(0);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedHistoryUser, setSelectedHistoryUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [page]);

  async function loadUsers(nextPage = page) {
    setLoading(true);
    try {
      const response = await userApi.getUsers({
        page: nextPage,
        size: 8,
        sortBy: "createdAt",
        sortDirection: "desc",
      });
      setUsersPage(response);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveUser(payload) {
    setSubmitting(true);
    try {
      await userApi.updateUser(editingUser.id, payload);
      if (user?.id === editingUser.id) {
        await refreshProfile();
      }
      setEditingUser(null);
      await loadUsers();

      if (selectedHistoryUser?.id === editingUser.id) {
        await handleViewHistory({ ...selectedHistoryUser, ...payload });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleViewHistory(user) {
    setSelectedHistoryUser(user);
    setHistoryLoading(true);
    try {
      const historyResponse = await userApi.getBorrowingHistory(user.id);
      setHistory(historyResponse);
    } finally {
      setHistoryLoading(false);
    }
  }

  const users = usersPage?.content || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        description="Manage members, switch roles, enable or disable accounts, and inspect borrowing history without leaving the admin workspace."
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel overflow-hidden rounded-[2rem]">
          <div className="border-b border-slate-200/80 px-5 py-4">
            <p className="display-font text-2xl font-semibold text-slate-950">{usersPage?.totalElements || 0} registered users</p>
            <p className="mt-1 text-sm text-slate-500">Administrative control surface for account status and roles.</p>
          </div>

          {loading ? (
            <div className="p-6">
              <Loader label="Loading users..." />
            </div>
          ) : users.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No users found" description="Registered users will appear here for role and status management." />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200/70">
                  <thead className="bg-slate-50/80 text-left text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Member</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 bg-white/85">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-5 py-5">
                          <p className="font-semibold text-slate-950">{user.fullName}</p>
                          <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                        </td>
                        <td className="px-5 py-5">
                          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-5 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              user.active ? "bg-teal-100 text-teal-700" : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {user.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-5 text-sm text-slate-500">{formatDate(user.createdAt)}</td>
                        <td className="px-5 py-5">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" className="gap-2" onClick={() => setEditingUser(user)}>
                              <Pencil size={16} />
                              Edit
                            </Button>
                            <Button variant="secondary" className="gap-2" onClick={() => handleViewHistory(user)}>
                              <History size={16} />
                              History
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={usersPage.page}
                totalPages={usersPage.totalPages}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            </>
          )}
        </div>

        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Borrowing History</p>
          <h2 className="display-font mt-3 text-2xl font-semibold text-slate-950">
            {selectedHistoryUser ? selectedHistoryUser.fullName : "Select a user"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Review all borrowing records for a member, including returns and accumulated fines.
          </p>

          {historyLoading ? (
            <div className="mt-6">
              <Loader label="Loading borrowing history..." />
            </div>
          ) : !selectedHistoryUser ? (
            <div className="mt-6">
              <EmptyState
                title="Choose a user"
                description="Use the History button on a member row to inspect issue records here."
              />
            </div>
          ) : history.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No borrowing records"
                description="This member has not been issued any books yet."
              />
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {history.map((item) => (
                <div key={item.id} className="rounded-[1.5rem] border border-slate-200/80 bg-white/80 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-950">{item.bookTitle}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.bookAuthor}</p>
                    </div>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        item.active
                          ? item.overdue
                            ? "bg-orange-100 text-orange-700"
                            : "bg-teal-100 text-teal-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.active ? (item.overdue ? "Overdue" : "Active") : "Returned"}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-500">
                    <p>Issued: {formatDate(item.issueDate)}</p>
                    <p>Due: {formatDate(item.dueDate)}</p>
                    <p>Returned: {item.returnedAt ? formatDate(item.returnedAt) : "Pending"}</p>
                    <p>Fine: {formatCurrency(item.fineAmount)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <UserEditModal
        open={Boolean(editingUser)}
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSubmit={handleSaveUser}
        submitting={submitting}
      />
    </div>
  );
}
