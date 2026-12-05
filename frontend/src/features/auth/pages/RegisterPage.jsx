import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../../components/AuthLayout";
import GoogleAuthButton from "../../../components/GoogleAuthButton";
import PasswordChecklist from "../../../components/PasswordChecklist";
import {
  Field,
  PasswordInput,
  inputClass,
} from "../../../components/FormControls";
import { registerSchema } from "../../../utils/validation";
import { homeFor } from "../../../utils/homeFor";
import { registerUser } from "../authApi";

export default function RegisterPage({ variant = "learner" }) {
  const isTutor = variant === "tutor";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { password: "" },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const { user } = await dispatch(
        registerUser({ ...values, role: isTutor ? "tutor" : "student" }),
      );
      navigate(homeFor(user, variant), { replace: true });
    } catch (err) {
      const fieldErrors = err.response?.data?.errors;
      if (fieldErrors) {
        fieldErrors.forEach(({ field, message }) =>
          setError(field, { message }),
        );
      } else {
        setServerError(
          err.response?.data?.message ||
            "Something went wrong. Please try again.",
        );
      }
    }
  };

  return (
    <AuthLayout variant={variant}>
      <div className="rounded-2xl border border-line bg-surface p-8 shadow-sm">
        <h1 className="text-center font-display text-3xl font-bold text-forest">
          {isTutor ? "Apply to teach on Lumora" : "Create your account"}
        </h1>
        <p className="mt-2 text-center text-sm text-muted">
          {isTutor
            ? "Create your instructor account and start building courses."
            : "Learn with AI Tutors and switch to Instructor mode anytime."}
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
          <Field id="name" label="Full name" error={errors.name?.message}>
            <input
              id="name"
              autoComplete="name"
              placeholder="Priya Sharma"
              className={inputClass(!!errors.name)}
              {...register("name")}
            />
          </Field>

          <Field id="email" label="Email address" error={errors.email?.message}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass(!!errors.email)}
              {...register("email")}
            />
          </Field>

          <Field
            id="password"
            label="Password"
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

          <p className="rounded-lg bg-mint/50 px-4 py-3 text-xs text-ink">
            One account supports both Learner and Instructor capabilities.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary disabled:opacity-60"
          >
            {isSubmitting ? "Creating account…" : "Create Free Account"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        <GoogleAuthButton variant={variant} onError={setServerError} />

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            to={isTutor ? "/teach/login" : "/login"}
            className="font-semibold text-primary hover:text-forest"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
