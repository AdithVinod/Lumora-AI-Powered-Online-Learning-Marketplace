import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { googleLogin } from "../features/auth/authApi";
import { homeFor } from "../utils/homeFor";

export default function GoogleAuthButton({ variant = "learner", onError }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSuccess = async ({ credential }) => {
    try {
      const { user } = await dispatch(
        googleLogin(credential, variant === "tutor" ? "tutor" : "student"),
      );
      navigate(homeFor(user, variant), { replace: true });
    } catch (err) {
      onError(err.response?.data?.message || "Google sign-in failed.");
    }
  };

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError("Google sign-in failed.")}
        text="continue_with"
        shape="rectangular"
        width="352"
      />
    </div>
  );
}
