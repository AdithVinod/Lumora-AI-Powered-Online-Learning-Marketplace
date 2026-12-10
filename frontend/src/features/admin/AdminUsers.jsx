import { useCallback, useEffect, useRef, useState } from "react";
import { Search, UserX, UserCheck, Users } from "lucide-react";
import { fetchUsers, setUserStatus } from "./userApi";

const LIMIT = 5;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const select =
  "rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";

const ROLE_STYLE = {
  student: "bg-[#E5F3EC] text-[#123C35]",
  tutor: "bg-[#F6EBD4] text-[#7A5410]",
  admin: "bg-[#123C35] text-white",
};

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
    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#DCEBE3] font-bold text-[#123C35]">
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState(null); // user awaiting confirmation
  const [acting, setActing] = useState(false);
  const requestId = useRef(0);

  // Wait until the admin stops typing before calling the API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (page, append) => {
      const id = ++requestId.current; // newer requests make older ones obsolete
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const data = await fetchUsers({
          page,
          limit: LIMIT,
          search: debouncedSearch,
          role,
          status,
        });
        if (id !== requestId.current) return;
        setUsers((prev) => {
          if (!append) return data.users;
          const seen = new Set(prev.map((u) => u._id));
          return [...prev, ...data.users.filter((u) => !seen.has(u._id))];
        });
        setMeta({ page: data.page, total: data.total, hasMore: data.hasMore });
      } catch (err) {
        if (id === requestId.current)
          setError(err.response?.data?.message || "Could not load users");
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedSearch, role, status],
  );

  // Any filter change starts again from page 1
  useEffect(() => {
    load(1, false);
  }, [load]);

  const confirm = async () => {
    const next = target.status === "active" ? "suspended" : "active";
    setActing(true);
    try {
      const updated = await setUserStatus(target._id, next);
      setUsers((list) =>
        list.map((u) => (u._id === updated._id ? updated : u)),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update user");
    } finally {
      setActing(false);
      setTarget(null);
    }
  };

  const suspending = target?.status === "active";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          User Management
        </h1>
        <p className="text-[#71817A]">
          View accounts and roles, and suspend or reinstate users.
        </p>
      </div>

      <div className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E4E8DF] px-3 py-2">
            <Search size={18} className="text-[#71817A]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={select}
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            <option value="student">Students</option>
            <option value="tutor">Tutors</option>
            <option value="admin">Admins</option>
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
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-[#71817A]">
            <Users className="mx-auto mb-2" />
            No users match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-[#71817A]">
                <tr>
                  {["User", "Role", "Joined", "Status", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isAdmin = u.roles.includes("admin");
                  return (
                    <tr key={u._id} className="border-t border-[#E4E8DF]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} />
                          <div className="min-w-0">
                            <p className="font-bold">{u.name}</p>
                            <p className="truncate text-xs text-[#71817A]">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <span
                              key={r}
                              className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${ROLE_STYLE[r]}`}
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 text-[#71817A]">
                        {new Date(u.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${u.status === "active" ? "bg-[#DCEBE3] text-[#123C35]" : "bg-red-50 text-red-700"}`}
                        >
                          {u.status === "active" ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-4">
                        {isAdmin ? (
                          <span className="text-[#71817A]">—</span>
                        ) : (
                          <button
                            onClick={() => setTarget(u)}
                            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${u.status === "active" ? "border-red-200 text-red-600 hover:bg-red-50" : "border-[#168568] text-[#168568] hover:bg-[#E5F3EC]"}`}
                          >
                            {u.status === "active" ? (
                              <>
                                <UserX size={14} /> Suspend
                              </>
                            ) : (
                              <>
                                <UserCheck size={14} /> Reinstate
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && users.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8DF] p-4 text-sm">
            <span className="text-[#71817A]">
              Showing {users.length} of {meta.total} users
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

      {target && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          onClick={() => setTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="font-display text-xl font-bold text-[#123C35]">
              {suspending ? "Suspend user?" : "Reinstate user?"}
            </h2>
            <p className="text-sm text-[#71817A]">
              {suspending
                ? `${target.name} will be signed out and unable to log in until reinstated.`
                : `${target.name} will be able to log in again.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setTarget(null)}
                className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirm}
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
