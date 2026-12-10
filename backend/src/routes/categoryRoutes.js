import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
} from "../controllers/categoryController.js";

const router = Router();

router.use(protect, authorize("admin"));
router.route("/").get(getCategories).post(createCategory);
router.route("/:id").patch(updateCategory).delete(deleteCategory);

export default router;