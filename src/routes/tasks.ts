import { Router, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import Task from '../models/Task';
import Project from '../models/Project';
import AuthRequest from '../middleware/auth';

const router = Router();

// Créer une tâche
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, projectId, priority, dueDate } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ error: 'Le titre et l\'ID du projet sont requis' });
    }

    // Vérifier que le projet existe et que l'utilisateur en est membre
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }

    const isMember = project.members.some((m: any) => m.toString() === req.userId);
    const isOwner = project.owner.toString() === req.userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ error: 'Vous n\'êtes pas membre de ce projet' });
    }

    const newTask = new Task({
      title,
      description,
      project: projectId,
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    await newTask.save();
    await newTask.populate('project assignee', 'name username email');

    res.status(201).json(newTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer les tâches d'un projet
router.get('/project/:projectId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;

    // Vérifier que le projet existe et que l'utilisateur en est membre
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }

    const isMember = project.members.some((m: any) => m.toString() === req.userId);
    const isOwner = project.owner.toString() === req.userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ error: 'Vous n\'êtes pas membre de ce projet' });
    }

    const tasks = await Task.find({ project: projectId })
      .populate('assignee', 'username email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer une tâche spécifique
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project')
      .populate('assignee', 'username email');

    if (!task) {
      return res.status(404).json({ error: 'Tâche non trouvée' });
    }

    // Vérifier que l'utilisateur est membre du projet
    const project = await Project.findById(task.project);
    const isMember = project?.members.some((m: any) => m.toString() === req.userId);
    const isOwner = project?.owner.toString() === req.userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Mettre à jour une tâche
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ error: 'Tâche non trouvée' });
    }

    // Vérifier que l'utilisateur est membre du projet
    const project = await Project.findById(task.project);
    const isMember = project?.members.some((m: any) => m.toString() === req.userId);
    const isOwner = project?.owner.toString() === req.userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const { title, description, status, priority, dueDate, assignee } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignee !== undefined) task.assignee = assignee;
    task.updatedAt = new Date();

    await task.save();
    await task.populate('assignee', 'username email');

    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Supprimer une tâche
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');

    if (!task) {
      return res.status(404).json({ error: 'Tâche non trouvée' });
    }

    // Vérifier que l'utilisateur est propriétaire du projet
    const project = await Project.findById(task.project);
    if (project?.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Seul le propriétaire du projet peut supprimer les tâches' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Tâche supprimée avec succès' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
