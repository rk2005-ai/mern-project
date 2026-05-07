import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../hooks/useAuth";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#f8fafc_0%,#ecfeff_45%,#fff7ed_100%)] p-5">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_90px_rgba(15,23,42,0.14)] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="grid-lines bg-slate-950 p-10 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-teal-200">Member onboarding</p>
          <h1 className="display-font mt-4 text-4xl font-semibold">Create your library account</h1>
          <p className="mt-5 text-sm leading-7 text-slate-300">
            Members can browse books, track their issued titles, and watch due dates from a protected
            dashboard without exposing administrative tools.
          </p>

          <div className="mt-10 space-y-4 rounded-[1.75rem] border border-white/10 bg-white/6 p-6">
            <p className="text-sm font-semibold text-white">What happens next</p>
            <p className="text-sm leading-6 text-slate-300">1. Your account is created with the USER role.</p>
            <p className="text-sm leading-6 text-slate-300">2. JWT authentication starts your session instantly.</p>
            <p className="text-sm leading-6 text-slate-300">3. Admins can later review your borrowing activity.</p>
          </div>
        </section>

        <section className="p-6 sm:p-10">
          <h2 className="display-font text-3xl font-semibold text-slate-950">Start in a minute</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Fill in your details and the app signs you in immediately after registration.
          </p>

          <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input
              label="Full name"
              value={form.fullName}
              onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
              required
            />
            <Input
              label="Phone number"
              value={form.phoneNumber}
              onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
            />
            <Input
              label="Email"
              type="email"
              className="md:col-span-2"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
            <Input
              label="Password"
              type="password"
              className="md:col-span-2"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
            />

            {error ? <p className="md:col-span-2 rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-700">{error}</p> : null}

            <div className="md:col-span-2 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button type="submit" className="sm:min-w-52" disabled={submitting}>
                {submitting ? <Loader label="Creating account..." /> : "Create account"}
              </Button>
              <p className="text-sm text-slate-500">
                Already registered?{" "}
                <Link className="font-semibold text-teal-700" to="/login">
                  Sign in instead
                </Link>
                .
              </p>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
