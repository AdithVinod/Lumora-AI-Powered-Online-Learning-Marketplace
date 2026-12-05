import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";
import api from "../../../api/axios";
import AuthLayout from "../../../components/AuthLayout";
import { Field, inputClass } from "../../../components/FormControls";
import { forgotSchema } from "../../../utils/validation";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async ({ email }) => {
    setServerError("");
    try {
      await api.post("/auth/forgot-password", { email });
      setSentTo(email);
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <AuthLayout>
      <div className="rounded-2xl border border-line bg-surface p-8 shadow-sm">
        {sentTo ? (
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint text-primary">
              <MailCheck size={26} />
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold text-forest">
              Check your email
            </h1>
            <p className="mt-2 text-sm text-muted">
              If an account exists for{" "}
              <span className="font-semibold text-ink">{sentTo}</span>, we've
              sent a reset link. It expires in 15 minutes.
            </p>
            <button
              onClick={() => setSentTo("")}
              className="mt-6 text-sm font-semibold text-primary hover:text-forest"
            >
              Didn't get it? Try again
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-center font-display text-3xl font-bold text-forest">
              Reset your password
            </h1>
            <p className="mt-2 text-center text-sm text-muted">
              Enter your email address and we will send a secure reset link.
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {serverError}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-6 space-y-5"
            >
              <Field
                id="email"
                label="Email address"
                error={errors.email?.message}
              >
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={inputClass(!!errors.email)}
                  {...register("email")}
                />
              </Field>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary disabled:opacity-60"
              >
                {isSubmitting ? "Sending…" : "Send Reset Link"}
              </button>
            </form>
          </>
        )}

        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:text-forest"
        >
          <ArrowLeft size={16} /> Back to Log in
        </Link>
      </div>
    </AuthLayout>
  );
}
