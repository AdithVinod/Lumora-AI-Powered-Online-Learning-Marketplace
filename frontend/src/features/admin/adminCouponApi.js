import api from "../../api/axios";

export const fetchCoupons = () => api.get("/admin/coupons").then((r) => r.data.coupons);
export const createCoupon = (body) => api.post("/admin/coupons", body);
export const updateCoupon = (id, body) => api.patch(`/admin/coupons/${id}`, body);
export const deleteCoupon = (id) => api.delete(`/admin/coupons/${id}`);