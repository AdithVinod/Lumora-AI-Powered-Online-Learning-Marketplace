import api from "../../api/axios";

export const getProfile = () => api.get("/profile").then((r) => r.data);
export const saveProfile = (body) => api.patch("/profile", body).then((r) => r.data);
export const changePassword = (body) => api.put("/profile/password", body).then((r) => r.data);
export const removeAvatar = () => api.delete("/profile/avatar").then((r) => r.data);
export const uploadAvatar = (file) => {
  const form = new FormData();
  form.append("image", file);
  return api.put("/profile/avatar", form).then((r) => r.data);
};