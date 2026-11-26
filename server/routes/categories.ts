import { Router, Response } from 'express';
import { db, Category } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// GET all categories
router.get('/', (req, res: Response): void => {
  try {
    const data = db.read();
    const activeCategories = data.categories
      .filter((c) => c.is_active !== false)
      .sort((a, b) => a.display_order - b.display_order);

    res.json({
      success: true,
      count: activeCategories.length,
      items: activeCategories,
      categories: activeCategories
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// POST add category (Admin only)
router.post('/', requireAuth, requireAdmin, (req, res: Response): void => {
  try {
    const { slug, icon, name_uz, name_ru, name_en, display_order } = req.body;
    if (!slug || !name_uz) {
      res.status(400).json({ success: false, error: 'Slug va name_uz kiritilishi shart.' });
      return;
    }

    const newCat: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      slug: slug.toLowerCase().trim(),
      icon: icon || '📁',
      name_uz: name_uz.trim(),
      name_ru: name_ru || name_uz,
      name_en: name_en || name_uz,
      display_order: Number(display_order) || 99,
      is_active: true,
      created_at: new Date().toISOString()
    };

    db.write((draft) => {
      draft.categories.push(newCat);
    });

    res.status(201).json({ success: true, category: newCat });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
