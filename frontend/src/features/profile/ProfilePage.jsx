import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { Camera, Eye, EyeOff, Trash2 } from "lucide-react";
import Avatar from "../../components/Avatar";
import { updateUser } from "../auth/authSlice";
import * as profileApi from "./profileApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white p-6";
const input =
  "mt-1 w-full rounded-xl border border-[#E4E8DF] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#168568] focus:ring-2 focus:ring-[#168568]/20 disabled:bg-[#F8F7F0]";
const button =
  "rounded-xl bg-[#123C35] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#168568] disabled:opacity-60";
const NAME = /^[A-Za-z][A-Za-z\s.'-]*$/;
const STRONG = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/;
const EMPTY_PASSWORD = { currentPassword: "", newPassword: "", confirm: "" };

const errorText = (err) =>
  err.response?.data?.message || "Something went wrong";

function Message({ value }) {
  if (!value) return null;
  return (
    <p
      role="status"
      className={`text-sm font-semibold ${value.ok ? "text-[#168568]" : "text-red-600"}`}
    >
      {value.text}
    </p>
  );
}

function PasswordField({ label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block text-sm font-semibold">
      {label}
      <span className="relative block">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          className={`${input} pr-11`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={show}
          className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-[#71817A] hover:text-[#123C35]"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}

export default function ProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const isTutor = useLocation().pathname.startsWith("/tutor");
  const fileRef = useRef(null);

  const [form, setForm] = useState(null);
  const [hasPassword, setHasPassword] = useState(true);
  const [passwords, setPasswords] = useState(EMPTY_PASSWORD);
  const [photoMsg, setPhotoMsg] = useState(null);
  const [detailsMsg, setDetailsMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [busy, setBusy] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    profileApi
      .getProfile()
      .then(({ user: u, hasPassword: has }) => {
        setForm({
          name: u.name || "",
          phone: u.phone || "",
          headline: u.headline || "",
          bio: u.bio || "",
        });
        setHasPassword(has);
      })
      .catch((err) => setLoadError(errorText(err)));
  }, []);

  if (loadError) return <p className="text-red-600">{loadError}</p>;
  if (!form) return <p className="text-[#71817A]">Loading…</p>;

  // Shared busy and error handling for every action on this page
  const run = async (key, setMsg, action) => {
    setBusy(key);
    setMsg(null);
    try {
      setMsg({ ok: true, text: await action() });
    } catch (err) {
      setMsg({ ok: false, text: errorText(err) });
    } finally {
      setBusy("");
    }
  };

  const onPhoto = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      return setPhotoMsg({
        ok: false,
        text: "Use a JPG, PNG or WEBP up to 2 MB",
      });
    }
    run("photo", setPhotoMsg, async () => {
      const data = await profileApi.uploadAvatar(file);
      dispatch(updateUser(data.user));
      return "Photo updated";
    });
  };

  const onRemove = () =>
    run("photo", setPhotoMsg, async () => {
      const data = await profileApi.removeAvatar();
      dispatch(updateUser(data.user));
      return "Photo removed";
    });

  const onDetails = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || !NAME.test(form.name.trim())) {
      return setDetailsMsg({
        ok: false,
        text: "Enter a valid name (at least 2 letters)",
      });
    }
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      return setDetailsMsg({
        ok: false,
        text: "Enter a valid 10-digit mobile number",
      });
    }
    run("details", setDetailsMsg, async () => {
      const data = await profileApi.saveProfile(form);
      dispatch(updateUser(data.user));
      return "Profile saved";
    });
  };

  const onPassword = (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirm } = passwords;
    if (!STRONG.test(newPassword)) {
      return setPasswordMsg({
        ok: false,
        text: "Use 8 to 64 characters with upper, lower, number and symbol",
      });
    }
    if (newPassword !== confirm) {
      return setPasswordMsg({ ok: false, text: "Passwords do not match" });
    }
    run("password", setPasswordMsg, async () => {
      await profileApi.changePassword({ currentPassword, newPassword });
      setPasswords(EMPTY_PASSWORD);
      setHasPassword(true);
      return "Password updated";
    });
  };

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
    className: input,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#123C35]">
        Profile settings
      </h1>

      <section className={`${card} flex flex-wrap items-center gap-5`}>
        <Avatar
          user={user}
          className="h-24 w-24 text-3xl ring-4 ring-[#DCEBE3]"
        />
        <div className="space-y-2">
          <p className="text-lg font-bold">{user.name}</p>
          <p className="text-sm text-[#71817A]">{user.email}</p>
          <div className="flex gap-2">
            <button
              type="button"
              className={`${button} flex items-center gap-2`}
              disabled={busy === "photo"}
              onClick={() => fileRef.current.click()}
            >
              <Camera size={16} />{" "}
              {busy === "photo" ? "Please wait…" : "Change photo"}
            </button>
            {user.avatar && (
              <button
                type="button"
                aria-label="Remove photo"
                disabled={busy === "photo"}
                onClick={onRemove}
                className="rounded-xl border border-[#E4E8DF] px-3 hover:bg-[#E5F3EC]"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={onPhoto}
          />
          <Message value={photoMsg} />
        </div>
      </section>

      <form onSubmit={onDetails} className={`${card} space-y-4`} noValidate>
        <h2 className="font-display text-xl font-bold">Personal details</h2>
        <label className="block text-sm font-semibold">
          Full name
          <input {...field("name")} maxLength={50} />
        </label>
        <label className="block text-sm font-semibold">
          Mobile number
          <input {...field("phone")} maxLength={10} inputMode="numeric" />
        </label>
        {isTutor && (
          <label className="block text-sm font-semibold">
            Headline
            <input
              {...field("headline")}
              maxLength={100}
              placeholder="Full-stack developer and mentor"
            />
          </label>
        )}
        <label className="block text-sm font-semibold">
          About you
          <textarea {...field("bio")} maxLength={500} rows={4} />
          <span className="text-xs font-normal text-[#71817A]">
            {form.bio.length}/500
          </span>
        </label>
        <Message value={detailsMsg} />
        <button className={button} disabled={busy === "details"}>
          Save changes
        </button>
      </form>

      <form onSubmit={onPassword} className={`${card} space-y-4`} noValidate>
        <h2 className="font-display text-xl font-bold">
          {hasPassword ? "Change password" : "Set a password"}
        </h2>
        {[
          ...(hasPassword ? [["currentPassword", "Current password"]] : []),
          ["newPassword", "New password"],
          ["confirm", "Confirm new password"],
        ].map(([key, label]) => (
          <PasswordField
            key={key}
            label={label}
            value={passwords[key]}
            onChange={(e) =>
              setPasswords({ ...passwords, [key]: e.target.value })
            }
            autoComplete={
              key === "currentPassword" ? "current-password" : "new-password"
            }
          />
        ))}
        <Message value={passwordMsg} />
        <button className={button} disabled={busy === "password"}>
          Update password
        </button>
      </form>
    </div>
  );
}
