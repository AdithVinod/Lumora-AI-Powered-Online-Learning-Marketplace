import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import api from "../../../api/axios";
import AuthLayout from "../../../components/AuthLayout";
import PasswordChecklist from "../../../components/PasswordChecklist";
import { Field, PasswordInput } from "../../../components/FormControls";
import { resetSchema } from "../../../utils/validation";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await api.post(`/auth/reset-password/${token}`, values);
      setDone(true);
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
        {done ? (
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint text-primary">
              <CheckCircle2 size={26} />
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold text-forest">
              Password updated
            </h1>
            <p className="mt-2 text-sm text-muted">
              You've been signed out of all devices. Log in with your new
              password.
            </p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary"
            >
              Go to Log in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-center font-display text-3xl font-bold text-forest">
              Choose a new password
            </h1>
            <p className="mt-2 text-center text-sm text-muted">
              Pick a strong password you haven't used before.
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {serverError}{" "}
                <Link to="/forgot-password" className="font-semibold underline">
                  Request a new link
                </Link>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-6 space-y-5"
            >
              <Field
                id="password"
                label="New password"
                error={errors.password?.message}
              >
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  hasError={!!errors.password}
                  {...register("password")}
                />
                <PasswordChecklist value={watch("password")} />
              </Field>

              <Field
                id="confirmPassword"
                label="Confirm password"
                error={errors.confirmPassword?.message}
              >
                <PasswordInput
                  id="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  hasError={!!errors.confirmPassword}
                  {...register("confirmPassword")}
                />
              </Field>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary disabled:opacity-60"
              >
                {isSubmitting ? "Updating…" : "Reset Password"}
              </button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
