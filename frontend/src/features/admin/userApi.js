import api from "../../api/axios";

export const fetchUsers = async (params) => {
  const { data } = await api.get("/admin/users", { params });
  return data; // { users, total, page, hasMore }
};

export const setUserStatus = async (id, status) => {
  const { data } = await api.patch(`/admin/users/${id}/status`, { status });
  return data.user;
};