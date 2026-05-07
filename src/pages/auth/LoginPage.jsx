import { BookCopy, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../hooks/useAuth";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "admin@library.com", password: "admin12345" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[linear-gradient(135deg,#0f172a_0%,#122032_45%,#0f766e_100%)] p-5 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden rounded-[2rem] border border-white/10 bg-white/5 p-10 text-white backdrop-blur lg:flex lg:flex-col">
        <div className="max-w-xl">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-200">Library OS</p>
          <h1 className="display-font mt-6 text-5xl font-semibold leading-tight">
            Run your library like a polished SaaS product.
          </h1>
          <p className="mt-6 text-base leading-8 text-slate-200">
            Manage members, inventories, borrowing cycles, overdue fines, and administrative access
            from one secure interface.
          </p>
        </div>

        <div className="mt-auto grid gap-4 md:grid-cols-3">
          {[
            { icon: BookCopy, title: "Inventory Control", body: "Searchable books, cover uploads, pagination, and stock visibility." },
            { icon: Mail, title: "Role Security", body: "JWT-powered access for admins and members with protected routes." },
            { icon: LockKeyhole, title: "Borrowing Flow", body: "Issue, return, due dates, and fine tracking without spreadsheet chaos." },
          ].map((item) => (
            <div key={item.title} className="rounded-[1.75rem] border border-white/10 bg-white/6 p-5">
              <item.icon className="text-teal-200" size={20} />
              <p className="mt-5 text-lg font-semibold">{item.title}</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center">
        <div className="w-full max-w-xl rounded-[2rem] bg-white px-6 py-10 shadow-[0_30px_90px_rgba(15,23,42,0.24)] sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-teal-700">Welcome back</p>
          <h2 className="display-font mt-4 text-4xl font-semibold text-slate-950">Sign in</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Default admin credentials are prefilled so you can explore the full system immediately.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
            />

            {error ? <p className="rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-700">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? <Loader label="Signing in..." /> : "Sign in to dashboard"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-slate-500">
            Need a member account?{" "}
            <Link className="font-semibold text-teal-700" to="/register">
              Create one here
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
