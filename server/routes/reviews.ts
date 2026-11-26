import { Router, Response } from 'express';
import { db, Review } from '../db.js';
import { requireAuth, AuthRequest } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// GET reviews for a project
router.get('/', (req, res: Response): void => {
  try {
    const { project_id } = req.query;
    const data = db.read();
    let items = [...data.reviews];

    if (project_id && typeof project_id === 'string') {
      items = items.filter((r) => r.project_id === project_id);
    }

    res.json({ success: true, count: items.length, reviews: items });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// POST review (Client leaves review)
router.post('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const { project_id, order_id, rating, comment } = req.body;

    if (!project_id || !rating || !comment) {
      res.status(400).json({ success: false, error: 'project_id, rating va sharh matni shart.' });
      return;
    }

    const numRating = Math.max(1, Math.min(5, Number(rating)));

    const newRev: Review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      project_id,
      order_id,
      author_id: user.id,
      author_name: user.full_name,
      author_avatar: user.avatar_url,
      rating: numRating,
      comment: comment.trim(),
      created_at: new Date().toISOString()
    };

    db.write((draft) => {
      draft.reviews.unshift(newRev);

      // Recalculate project rating
      const projReviews = draft.reviews.filter((r) => r.project_id === project_id);
      const avg = projReviews.reduce((sum, r) => sum + r.rating, 0) / projReviews.length;
      const proj = draft.projects.find((p) => p.id === project_id);
      if (proj) {
        proj.rating = Number(avg.toFixed(1));
      }
    });

    res.status(201).json({ success: true, review: newRev });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
