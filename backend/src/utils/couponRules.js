import Payment from '../models/Payment.js';

// The only place a discount is calculated
export const evaluateCoupon = async (coupon, studentId, price) => {
  const fail = (reason) => ({ ok: false, reason });
  const now = new Date();

  if (!coupon?.isActive) return fail('Invalid coupon code');
  if (now < coupon.startsAt) return fail('This offer has not started yet');
  if (now > coupon.endsAt) return fail('This coupon has expired');
  if (price < coupon.minPrice) return fail(`Valid on courses of ₹${coupon.minPrice} or more`);

  if (coupon.firstPurchaseOnly && (await Payment.exists({ student: studentId, status: 'paid' }))) {
    return fail('Only for your first purchase');
  }

  const paid = { coupon: coupon._id, status: 'paid' };
  if (coupon.usageLimit && (await Payment.countDocuments(paid)) >= coupon.usageLimit) {
    return fail('This coupon is fully used');
  }
  if ((await Payment.countDocuments({ ...paid, student: studentId })) >= coupon.perUserLimit) {
    return fail('You have already used this coupon');
  }

  let discount = coupon.type === 'percent' ? (price * coupon.value) / 100 : coupon.value;
  if (coupon.type === 'percent' && coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.floor(Math.min(discount, price));

  return { ok: true, discount, finalAmount: price - discount };
};