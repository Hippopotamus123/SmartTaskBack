import { Schema, model, Document, Types } from 'mongoose';

interface ITask extends Document {
  title: string;
  description: string;
  project: Types.ObjectId;
  assignee: Types.ObjectId | null;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>({
  title: {
    type: String,
    required: [true, 'Le titre de la tâche est requis'],
    trim: true,
    minlength: [3, 'Le titre doit contenir au moins 3 caractères'],
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  assignee: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'done'],
    default: 'todo',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  dueDate: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default model<ITask>('Task', taskSchema);
