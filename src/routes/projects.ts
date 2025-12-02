import { Router, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import Project from '../models/Project';
import AuthRequest from '../middleware/auth';

const router = Router();

// Créer un projet
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Le nom du projet est requis' });
    }

    const newProject = new Project({
      name,
      description,
      owner: req.userId,
      members: [req.userId],
    });

    await newProject.save();
    await newProject.populate('owner members', 'username email');

    res.status(201).json(newProject);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer tous les projets de l'utilisateur
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.userId }, { members: req.userId }],
    })
      .populate('owner', 'username email')
      .populate('members', 'username email');

    res.json(projects);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer un projet spécifique
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'username email')
      .populate('members', 'username email');

    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }

    // Vérifier si l'utilisateur est membre ou propriétaire
    const isMember = project.members.some((m: any) => m._id.toString() === req.userId);
    const isOwner = project.owner._id.toString() === req.userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Mettre à jour un projet
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }

    // Vérifier si l'utilisateur est propriétaire
    if (project.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Vous n\'avez pas la permission de modifier ce projet' });
    }

    const { name, description } = req.body;
    if (name) project.name = name;
    if (description) project.description = description;
    project.updatedAt = new Date();

    await project.save();
    await project.populate('owner members', 'username email');

    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Supprimer un projet
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }

    // Vérifier si l'utilisateur est propriétaire
    if (project.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Vous n\'avez pas la permission de supprimer ce projet' });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: 'Projet supprimé avec succès' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Ajouter un membre au projet
router.post('/:id/members', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }

    // Vérifier si l'utilisateur est propriétaire
    if (project.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Seul le propriétaire peut ajouter des membres' });
    }

    if (project.members.includes(userId)) {
      return res.status(400).json({ error: 'Cet utilisateur est déjà membre du projet' });
    }

    project.members.push(userId);
    await project.save();
    await project.populate('members', 'username email');

    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
