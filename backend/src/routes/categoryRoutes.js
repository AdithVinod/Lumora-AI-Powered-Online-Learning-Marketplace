import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
  uploadCategoryImage,
} from "../controllers/categoryController.js";
import { handleImageUpload } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect, authorize("admin"));
router.route("/").get(getCategories).post(createCategory);
router.route("/:id").patch(updateCategory).delete(deleteCategory);
router.put("/:id/image", handleImageUpload, uploadCategoryImage);

export default router;