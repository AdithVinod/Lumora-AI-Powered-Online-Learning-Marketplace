import { useCallback, useEffect, useRef, useState } from "react";
import { GraduationCap, Search, Tags, UserCheck, UserX } from "lucide-react";
import { fetchTutors, assignCategories } from "./tutorApi";
import { setUserStatus } from "./userApi";
import { fetchCategories } from "./categoryApi";
import AssignCategoriesModal from "./AssignCategoriesModal";

const LIMIT = 5;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const select =
  "rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";

function Avatar({ user }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt=""
        referrerPolicy="no-referrer"
        className="h-10 w-10 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F6EBD4] font-bold text-[#7A5410]">
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function AdminTutors() {
  const [tutors, setTutors] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [assigning, setAssigning] = useState(null); // tutor
  const [statusTarget, setStatusTarget] = useState(null); // tutor
  const [acting, setActing] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (page, append) => {
      const id = ++requestId.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const data = await fetchTutors({
          page,
          limit: LIMIT,
          search: debouncedSearch,
          status,
          category,
        });
        if (id !== requestId.current) return;
        setTutors((prev) => {
          if (!append) return data.tutors;
          const seen = new Set(prev.map((t) => t._id));
          return [...prev, ...data.tutors.filter((t) => !seen.has(t._id))];
        });
        setMeta({ page: data.page, total: data.total, hasMore: data.hasMore });
      } catch (err) {
        if (id === requestId.current)
          setError(err.response?.data?.message || "Could not load tutors");
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedSearch, status, category],
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  // Update the row, then refetch if it no longer matches the active filters
  const applyUpdate = (updated) => {
    setTutors((list) => list.map((t) => (t._id === updated._id ? updated : t)));

    const stillMatches =
      (!category || updated.categories.some((c) => c._id === category)) &&
      (!status || updated.status === status);

    if (!stillMatches) load(1, false);
  };

  // Throws on failure so the modal can show the server's message
  const saveCategories = async (ids) => {
    const updated = await assignCategories(assigning._id, ids);
    applyUpdate(updated);
    setAssigning(null);
  };

  const confirmStatus = async () => {
    const next = statusTarget.status === "active" ? "suspended" : "active";
    setActing(true);
    try {
      const updated = await setUserStatus(statusTarget._id, next);

      applyUpdate({ ...statusTarget, status: updated.status });
    } catch (err) {
      setError(err.response?.data?.message || "Could not update tutor");
    } finally {
      setActing(false);
      setStatusTarget(null);
    }
  };

  const suspending = statusTarget?.status === "active";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Tutor Management
        </h1>
        <p className="text-[#71817A]">
          Assign each tutor the categories they can teach in, and manage their
          access.
        </p>
      </div>

      <div className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E4E8DF] px-3 py-2">
            <Search size={18} className="text-[#71817A]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tutors by name or email…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={select}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={select}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className={card}>
        {loading ? (
          <p className="p-10 text-center text-[#71817A]">Loading…</p>
        ) : tutors.length === 0 ? (
          <div className="p-10 text-center text-[#71817A]">
            <GraduationCap className="mx-auto mb-2" />
            No tutors match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-[#71817A]">
                <tr>
                  {["Tutor", "Categories", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tutors.map((t) => (
                  <tr key={t._id} className="border-t border-[#E4E8DF]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar user={t} />
                        <div className="min-w-0">
                          <p className="font-bold">{t.name}</p>
                          <p className="truncate text-xs text-[#71817A]">
                            {t.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4">
                      {t.categories.length === 0 ? (
                        <span className="rounded-full bg-[#FBF1DC] px-2.5 py-1 text-xs font-bold text-[#7A5410]">
                          None assigned
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {t.categories.map((c) => (
                            <span
                              key={c._id}
                              className="rounded-full bg-[#E5F3EC] px-2.5 py-1 text-xs font-bold text-[#123C35]"
                            >
                              {c.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${t.status === "active" ? "bg-[#DCEBE3] text-[#123C35]" : "bg-red-50 text-red-700"}`}
                      >
                        {t.status === "active" ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setAssigning(t)}
                          className="flex items-center gap-1.5 rounded-lg border border-[#E4E8DF] px-3 py-1.5 text-xs font-semibold hover:bg-[#E5F3EC]"
                        >
                          <Tags size={14} /> Categories
                        </button>
                        <button
                          onClick={() => setStatusTarget(t)}
                          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${t.status === "active" ? "border-red-200 text-red-600 hover:bg-red-50" : "border-[#168568] text-[#168568] hover:bg-[#E5F3EC]"}`}
                        >
                          {t.status === "active" ? (
                            <>
                              <UserX size={14} /> Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck size={14} /> Reinstate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && tutors.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8DF] p-4 text-sm">
            <span className="text-[#71817A]">
              Showing {tutors.length} of {meta.total} tutors
            </span>
            {meta.hasMore && (
              <button
                onClick={() => load(meta.page + 1, true)}
                disabled={loadingMore}
                className="rounded-xl bg-[#123C35] px-4 py-2 font-semibold text-white disabled:opacity-60"
              >
                {loadingMore ? "Loading…" : "View more"}
              </button>
            )}
          </div>
        )}
      </div>

      {assigning && (
        <AssignCategoriesModal
          tutor={assigning}
          categories={categories}
          onSave={saveCategories}
          onClose={() => setAssigning(null)}
        />
      )}

      {statusTarget && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          onClick={() => setStatusTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="font-display text-xl font-bold text-[#123C35]">
              {suspending ? "Suspend tutor?" : "Reinstate tutor?"}
            </h2>
            <p className="text-sm text-[#71817A]">
              {suspending
                ? `${statusTarget.name} will be signed out and unable to log in until reinstated.`
                : `${statusTarget.name} will be able to log in again.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setStatusTarget(null)}
                className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmStatus}
                disabled={acting}
                className={`rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${suspending ? "bg-red-600" : "bg-[#168568]"}`}
              >
                {acting ? "Please wait…" : suspending ? "Suspend" : "Reinstate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
