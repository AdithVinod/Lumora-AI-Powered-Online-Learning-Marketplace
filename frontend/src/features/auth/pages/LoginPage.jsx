import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
// import { GoogleLogin } from "@react-oauth/google";
import AuthLayout from "../../../components/AuthLayout";
import {
  Field,
  PasswordInput,
  inputClass,
} from "../../../components/FormControls";
import { loginSchema } from "../../../utils/validation";
import { homeFor } from "../../../utils/homeFor";
// import { loginUser, googleLogin } from "../authApi";
import { loginUser } from "../authApi";
import GoogleAuthButton from "../../../components/GoogleAuthButton";

export default function LoginPage({ variant = "learner" }) {
  const isTutor = variant === "tutor";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const goHome = (user) => navigate(homeFor(user, variant), { replace: true });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const { user } = await dispatch(loginUser(values));
      goHome(user);
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  };

  //   const onGoogle = async ({ credential }) => {
  //     setServerError("");
  //     try {
  //       const { user } = await dispatch(
  //         googleLogin(credential, isTutor ? "tutor" : "student"),
  //       );
  //       goHome(user);
  //     } catch (err) {
  //       setServerError(err.response?.data?.message || "Google sign-in failed.");
  //     }
  //   };

  return (
    <AuthLayout variant={variant}>
      <div className="rounded-2xl border border-line bg-surface p-8 shadow-sm">
        <h1 className="text-center font-display text-3xl font-bold text-forest">
          {isTutor ? "Instructor sign in" : "Welcome back"}
        </h1>
        <p className="mt-2 text-center text-sm text-muted">
          {isTutor
            ? "Log in to manage your courses and earnings."
            : "Log in to continue your courses and AI study sessions."}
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
            action={
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary hover:text-forest"
              >
                Forgot password?
              </Link>
            }
          >
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              hasError={!!errors.password}
              {...register("password")}
            />
          </Field>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary disabled:opacity-60"
          >
            {isSubmitting ? "Signing in…" : "Sign in to Lumora"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="flex justify-center">
          <GoogleAuthButton variant={variant} onError={setServerError} />
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          {isTutor ? "New instructor? " : "New to Lumora? "}
          <Link
            to={isTutor ? "/teach/register" : "/register"}
            className="font-semibold text-primary hover:text-forest"
          >
            {isTutor ? "Apply to teach" : "Create an account"}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
