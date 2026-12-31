import api from "../../api/axios";

export const fetchCoupons = (courseId) => api.get(`/student/coupons/available/${courseId}`).then((r) => r.data.coupons);
export const applyCoupon = (body) => api.post("/student/coupons/apply", body).then((r) => r.data);
export const createOrder = (body) => api.post("/student/payments/order", body).then((r) => r.data);
export const verifyPayment = (body) => api.post("/student/payments/verify", body).then((r) => r.data);
export const fetchPayments = () => api.get("/student/payments").then((r) => r.data.payments);
export const fetchPayment = (id) => api.get(`/student/payments/${id}`).then((r) => r.data.payment);

// Razorpay's window is loaded only when someone pays
export const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Could not load Razorpay. Check your connection."));
    };
    document.body.appendChild(script);
  });

export const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;