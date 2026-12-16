import api from "../../api/axios";

export const fetchDashboard = async () => {
  const { data } = await api.get("/admin/dashboard");
  return data;
};
