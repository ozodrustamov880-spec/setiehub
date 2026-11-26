import { Router, Response } from 'express';
import { db, Project } from '../db.js';
import { requireAuth, AuthRequest, ADMIN_ALLOWED_EMAIL, verifyToken } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// GET all projects / sites
router.get('/', (req, res: Response): void => {
  try {
    const { category, search, developer_id, status = 'APPROVED', sort } = req.query;
    const data = db.read();
    let items = [...data.projects];

    // Filter by status (unless viewing own developer projects or admin)
    if (status) {
      items = items.filter((p) => p.status === status);
    }

    // Filter by category
    if (category && typeof category === 'string' && category !== 'all') {
      items = items.filter((p) => p.category_slug === category);
    }

    // Filter by developer
    if (developer_id && typeof developer_id === 'string') {
      items = items.filter((p) => p.developer_id === developer_id);
    }

    // Filter by search query
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tech.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sort === 'price_asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'sales') {
      items.sort((a, b) => b.sales_count - a.sales_count);
    } else {
      // Default: newest first
      items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    res.json({
      success: true,
      count: items.length,
      items: items, // for Netlify app.js syncWithBackend
      sites: items, // for Netlify frontend compatibility
      projects: items
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// GET single project by ID or slug
router.get('/:id', (req, res: Response): void => {
  try {
    const { id } = req.params;
    const data = db.read();
    const item = data.projects.find((p) => p.id === id || p.slug === id);

    if (!item) {
      res.status(404).json({ success: false, error: 'Loyiha topilmadi.' });
      return;
    }

    res.json({
      success: true,
      site: item,
      project: item
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// POST create project (Developer or Admin, or Netlify frontend sync)
router.post('/', (req: AuthRequest, res: Response): void => {
  try {
    let user = req.user;
    if (!user && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      const token = req.headers.authorization.split(' ')[1];
      const payload = verifyToken(token);
      if (payload && payload.id) {
        user = db.read().profiles.find((p) => p.id === payload.id);
      }
    }

    const {
      title,
      description,
      price,
      category_slug,
      demo_url,
      netlify_url,
      screenshots,
      tech,
      domain_price = 120000,
      developer_id,
      developer_name
    } = req.body;

    if (!title || !description || !price || !category_slug) {
      res.status(400).json({
        success: false,
        error: 'Nomi, tavsifi, narxi va kategoriyasi to\'ldirilishi shart.'
      });
      return;
    }

    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') +
      '-' +
      Math.floor(1000 + Math.random() * 9000);

    const defaultScreenshots =
      Array.isArray(screenshots) && screenshots.length > 0 ? screenshots : [];

    const devId = user?.id || developer_id || '00000000-0000-0000-0000-000000000002';
    const devName = user?.full_name || developer_name || 'Azizbek Rahimov';

    const newProject: Project = {
      id: `site-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      category_slug,
      developer_id: devId,
      developer_name: devName,
      developer_avatar: user?.avatar_url || devName.charAt(0).toUpperCase(),
      developer_rating: user?.rating || 5.0,
      developer_sales: user?.sales_count || 0,
      screenshots: defaultScreenshots,
      demo_url: demo_url || netlify_url || '',
      netlify_url: netlify_url || demo_url || '',
      tech: Array.isArray(tech) && tech.length > 0 ? tech : ['HTML5', 'CSS3', 'JavaScript'],
      status: 'APPROVED', // Immediately approved so it appears everywhere
      rating: 5.0,
      sales_count: 0,
      is_new: true,
      domain_price: Number(domain_price) || 120000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    db.write((draft) => {
      draft.projects.unshift(newProject);
    });

    res.status(201).json({
      success: true,
      message: 'Loyiha muvaffaqiyatli saqlandi va platformaga qo\'shildi!',
      project: newProject,
      site: newProject,
      item: newProject
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// PUT update project
router.put('/:id', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const data = db.read();
    const existing = data.projects.find((p) => p.id === id || p.slug === id);

    if (!existing) {
      res.status(404).json({ success: false, error: 'Loyiha topilmadi.' });
      return;
    }

    const isAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;
    if (existing.developer_id !== user.id && !isAdmin) {
      res.status(403).json({ success: false, error: 'Faqat loyiha egasi yoki admin uni o\'zgartira oladi.' });
      return;
    }

    const { title, description, price, category_slug, demo_url, screenshots, tech, status } = req.body;

    let updated: Project | undefined;

    db.write((draft) => {
      const proj = draft.projects.find((p) => p.id === existing.id);
      if (!proj) return;

      if (title) proj.title = title.trim();
      if (description) proj.description = description.trim();
      if (price !== undefined) proj.price = Number(price);
      if (category_slug) proj.category_slug = category_slug;
      if (demo_url !== undefined) {
        proj.demo_url = demo_url;
        proj.netlify_url = demo_url;
      }
      if (Array.isArray(screenshots)) proj.screenshots = screenshots;
      if (Array.isArray(tech)) proj.tech = tech;
      if (status && isAdmin) proj.status = status;
      proj.updated_at = new Date().toISOString();

      updated = proj;
    });

    res.json({
      success: true,
      message: 'Loyiha muvaffaqiyatli yangilandi.',
      project: updated,
      site: updated
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// DELETE project
router.delete('/:id', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const data = db.read();
    const existing = data.projects.find((p) => p.id === id || p.slug === id);

    if (!existing) {
      res.status(404).json({ success: false, error: 'Loyiha topilmadi.' });
      return;
    }

    const isAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;
    if (existing.developer_id !== user.id && !isAdmin) {
      res.status(403).json({ success: false, error: 'Sizda ushbu loyihani o\'chirish huquqi yo\'q.' });
      return;
    }

    db.write((draft) => {
      draft.projects = draft.projects.filter((p) => p.id !== existing.id);
    });

    res.json({
      success: true,
      message: 'Loyiha muvaffaqiyatli o\'chirildi.'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
