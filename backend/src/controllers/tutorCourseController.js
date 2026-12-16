import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Category from '../models/Category.js';
import { uploadBuffer, deleteImage } from '../utils/cloudinaryUpload.js';
import Section from '../models/Section.js';
import Lesson from '../models/Lesson.js';

const STATUSES = ['draft', 'pending', 'approved', 'rejected'];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isId = (v) => mongoose.isObjectIdOrHexString(v);

const sendError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'A course with this name already exists' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors)[0].message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
};

// Returns null if the category can be used, otherwise { code, message }
const checkCategory = async (categoryId) => {
  if (!isId(categoryId)) return { code: 400, message: 'Please choose a category' };
  const category = await Category.findById(categoryId);
  if (!category || !category.isActive) {
    return { code: 400, message: 'This category is not available' };
  }
  return null;
};

// Only ever finds the logged-in tutor's own course
const findOwnCourse = (req) =>
  isId(req.params.id)
    ? Course.findOne({ _id: req.params.id, tutor: req.user._id })
    : null;

export const getMyCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    sendError(res, error);
  }
};

export const getMyCourses = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 50);
    const search = String(req.query.search ?? '').trim();

    const filter = { tutor: req.user._id };
    if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
    if (search) filter.title = new RegExp(escapeRegex(search), 'i');

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .populate('category', 'name')
        .sort({ updatedAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Course.countDocuments(filter),
    ]);

    res.json({ courses, total, page, hasMore: page * limit < total });
  } catch (error) {
    sendError(res, error);
  }
};

export const getMyCourse = async (req, res) => {
  try {
    const query = findOwnCourse(req);
    if (!query) return res.status(400).json({ message: 'Invalid id' });
    const course = await query.populate('category', 'name');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ course });
  } catch (error) {
    sendError(res, error);
  }
};

export const createCourse = async (req, res) => {
  try {
    const { title, description, price, category } = req.body ?? {};

    const problem = await checkCategory(category);
    if (problem) return res.status(problem.code).json({ message: problem.message });

    const course = await Course.create({
      title,
      description,
      price,
      category,
      tutor: req.user._id,
    });
    await course.populate('category', 'name');
    res.status(201).json({ course });
  } catch (error) {
    sendError(res, error);
  }
};

export const updateCourse = async (req, res) => {
  try {
    const query = findOwnCourse(req);
    if (!query) return res.status(400).json({ message: 'Invalid id' });
    const course = await query;
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (course.status === 'pending') {
      return res.status(409).json({ message: 'This course is under review and cannot be edited' });
    }

    const { title, description, price, category } = req.body ?? {};

    if (category !== undefined && String(category) !== String(course.category)) {
      const problem = await checkCategory(category);
      if (problem) return res.status(problem.code).json({ message: problem.message });
      course.category = category;
    }
    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (price !== undefined) course.price = price;

    // Real edits to a live course need the admin to approve them again
    if (course.status === 'approved' && course.isModified()) {
      course.status = 'pending';
      course.submittedAt = new Date();
    }

    await course.save();
    await course.populate('category', 'name');
    res.json({ course });
  } catch (error) {
    sendError(res, error);
  }
};

export const submitCourse = async (req, res) => {
  try {
    const query = findOwnCourse(req);
    if (!query) return res.status(400).json({ message: 'Invalid id' });
    const course = await query;
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (!['draft', 'rejected'].includes(course.status)) {
      return res.status(409).json({ message: 'Only draft or rejected courses can be submitted' });
    }
    if (!course.thumbnail?.url) {
      return res.status(400).json({ message: 'Add a thumbnail before submitting' });
    }
    // The category may have been deactivated or deleted since
    const problem = await checkCategory(course.category);
    if (problem) return res.status(problem.code).json({ message: problem.message });

    course.status = 'pending';
    course.rejectionReason = '';
    course.submittedAt = new Date();
    await course.save();
    await course.populate('category', 'name');
    res.json({ course });
  } catch (error) {
    sendError(res, error);
  }
};

export const uploadThumbnail = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please choose an image' });

    const query = findOwnCourse(req);
    if (!query) return res.status(400).json({ message: 'Invalid id' });
    const course = await query;
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (course.status === 'pending') {
      return res.status(409).json({ message: 'This course is under review and cannot be edited' });
    }

    const oldPublicId = course.thumbnail?.publicId;
    course.thumbnail = await uploadBuffer(req.file.buffer, 'courses');
    if (course.status === 'approved') {
      course.status = 'pending';
      course.submittedAt = new Date();
    }
    await course.save();
    await deleteImage(oldPublicId);

    await course.populate('category', 'name');
    res.json({ course });
  } catch (error) {
    sendError(res, error);
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const query = findOwnCourse(req);
    if (!query) return res.status(400).json({ message: 'Invalid id' });
    const course = await query;
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (!['draft', 'rejected'].includes(course.status)) {
      return res.status(409).json({ message: 'Only draft or rejected courses can be deleted' });
    }

    await course.deleteOne();
    await Promise.all([
      Section.deleteMany({ course: course._id }),
      Lesson.deleteMany({ course: course._id }),
    ]);
    await deleteImage(course.thumbnail?.publicId);
    res.json({ message: 'Course deleted' });
  } catch (error) {
    sendError(res, error);
  }
};

export const getMyCourseStats = async (req, res) => {
  try {
    const rows = await Course.aggregate([
      { $match: { tutor: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats = { draft: 0, pending: 0, approved: 0, rejected: 0 };
    rows.forEach((r) => {
      stats[r._id] = r.count;
    });
    res.json({ stats });
  } catch (error) {
    sendError(res, error);
  }
};