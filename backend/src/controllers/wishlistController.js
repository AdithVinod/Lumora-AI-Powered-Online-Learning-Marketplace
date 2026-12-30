import mongoose from 'mongoose';
import Wishlist from '../models/Wishlist.js';
import Course from '../models/Course.js';
import Category from '../models/Category.js';
import Enrollment from '../models/Enrollment.js';

export const getWishlist = async (req, res, next) => {
  try {
    const [activeIds, ownedIds] = await Promise.all([
      Category.find({ isActive: true }).distinct('_id'),
      Enrollment.find({ student: req.user._id }).distinct('course'),
    ]);

    const items = await Wishlist.find({ student: req.user._id, course: { $nin: ownedIds } })
      .sort({ createdAt: -1 })
      .populate({
        path: 'course',
        match: { status: 'approved', category: { $in: activeIds } },
        select: 'title price category tutor thumbnail ratingAverage ratingCount',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'tutor', select: 'name' },
        ],
      });

    res.json({ courses: items.map((i) => i.course).filter(Boolean) });
  } catch (err) {
    next(err);
  }
};

export const addToWishlist = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const found =
      mongoose.isValidObjectId(courseId) &&
      (await Course.exists({ _id: courseId, status: 'approved' }));
    if (!found) return res.status(404).json({ message: 'Course not found' });

    const entry = { student: req.user._id, course: courseId };
    await Wishlist.updateOne(entry, entry, { upsert: true });
    res.json({ message: 'Added to wishlist' });
  } catch (err) {
    next(err);
  }
};

export const removeFromWishlist = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(404).json({ message: 'Course not found' });
    }
    await Wishlist.deleteOne({ student: req.user._id, course: courseId });
    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};