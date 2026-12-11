import Category from "../models/Category.js";
import { uploadBuffer, deleteImage } from '../utils/cloudinaryUpload.js';
import Course from "../models/Course.js";
import User from "../models/User.js";

export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body ?? {};
    const category = await Category.create({ name, description });
    res.status(201).json({ category });
  } catch (error) {
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)[0].message;
      return res.status(400).json({ message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const { name, description, isActive } = req.body ?? {};
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();
    res.json({ category });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid category id" });
    }
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)[0].message;
      return res.status(400).json({ message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    if (await Course.exists({ category: req.params.id })) {
      return res
        .status(409)
        .json({ message: 'This category has courses and cannot be deleted. Hide it instead.' });
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Remove the dead id from any tutor who had it
    await User.updateMany({ categories: category._id }, { $pull: { categories: category._id } });
    await deleteImage(category.image?.publicId);

    res.json({ message: 'Category deleted' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid category id' });
    }
    console.error(error);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const uploadCategoryImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please choose an image' });
    }

    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    const oldPublicId = category.image?.publicId;
    category.image = await uploadBuffer(req.file.buffer, 'categories');
    await category.save();
    await deleteImage(oldPublicId); // only after the new one is safely saved

    res.json({ category });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid category id' });
    }
    console.error(error);
    res.status(500).json({ message: 'Image upload failed' });
  }
};