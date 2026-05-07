import { useEffect, useState } from "react";
import { dashboardApi } from "../../api/dashboardApi";
import { issueApi } from "../../api/issueApi";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency, formatDate } from "../../utils/format";

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      try {
        const [statsData, issuesData] = await Promise.all([
          dashboardApi.getStats(),
          issueApi.getMyIssues(),
        ]);
        setStats(statsData);
        setIssues(issuesData);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="glass-panel rounded-[2rem] p-8">
        <Loader label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome, ${user?.fullName?.split(" ")[0] || "there"}`}
        description={
          isAdmin
            ? "Your admin dashboard surfaces core library health in one view so you can act on inventory, active loans, and overdue titles quickly."
            : "Your member dashboard keeps your issued books, due dates, and personal borrowing history easy to track."
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Books" value={stats?.totalBooks || 0} hint="All copies currently cataloged in the library." />
        <StatCard label="Issued Books" value={stats?.issuedBooks || 0} hint="Books that are currently checked out." accent="slate" />
        <StatCard label="Overdue Books" value={stats?.overdueBooks || 0} hint="Loans that need attention or follow-up." accent="orange" />
        <StatCard label="Active Users" value={stats?.activeUsers || 0} hint="Users who currently have access to the system." />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Recent Borrowing</p>
          <h2 className="display-font mt-3 text-2xl font-semibold text-slate-950">Your latest activity</h2>

          {issues.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No borrowing history yet"
                description="Once books are issued to this account, they will appear here with due dates and fine details."
              />
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {issues.slice(0, 5).map((issue) => (
                <div
                  key={issue.id}
                  className="rounded-[1.5rem] border border-slate-200/80 bg-white/85 p-4 shadow-[0_14px_32px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-950">{issue.bookTitle}</p>
                      <p className="mt-1 text-sm text-slate-500">{issue.bookAuthor}</p>
                    </div>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        issue.active
                          ? issue.overdue
                            ? "bg-orange-100 text-orange-700"
                            : "bg-teal-100 text-teal-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {issue.active ? (issue.overdue ? "Overdue" : "Active") : "Returned"}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-slate-500 sm:grid-cols-3">
                    <p>Issued: {formatDate(issue.issueDate)}</p>
                    <p>Due: {formatDate(issue.dueDate)}</p>
                    <p>Fine: {formatCurrency(issue.fineAmount)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Operating Notes</p>
          <h2 className="display-font mt-3 text-2xl font-semibold text-slate-950">How to use this workspace</h2>
          <div className="mt-6 space-y-4 text-sm leading-7 text-slate-500">
            <p>Admins can add books, issue returns, upload covers, manage members, and review borrowing history.</p>
            <p>Members can browse the catalog and track their own issue records from the protected dashboard and issue screens.</p>
            <p>Fine calculation happens automatically when a book is returned after the due date configured by your backend.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
