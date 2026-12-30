import api from "../../api/axios";

export const fetchWishlist = () => api.get("/student/wishlist").then((r) => r.data.courses);
export const addToWishlist = (id) => api.put(`/student/wishlist/${id}`);
export const removeFromWishlist = (id) => api.delete(`/student/wishlist/${id}`);