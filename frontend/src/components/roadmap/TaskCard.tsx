import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface Resource {
  title: string;
  url: string;
  type: 'video' | 'docs' | 'article' | 'course';
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  skillCategory: string;
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: string;
  resources: Resource[];
  completed: boolean;
  week: number;
}

interface TaskCardProps {
  task: RoadmapTask;
  onToggle: (id: string) => void;
}

const priorityColors: Record<string, string> = {
  High: 'bg-red-100 text-red-700 border-red-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Low: 'bg-green-100 text-green-700 border-green-200',
};

const categoryColors: Record<string, string> = {
  JavaScript: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  React: 'bg-blue-50 text-blue-800 border-blue-200',
  'Node.js': 'bg-green-50 text-green-800 border-green-200',
  Database: 'bg-purple-50 text-purple-800 border-purple-200',
  DevOps: 'bg-gray-100 text-gray-700 border-gray-200',
  TypeScript: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Testing: 'bg-orange-50 text-orange-800 border-orange-200',
};

const resourceIcons: Record<string, string> = {
  video: '🎬',
  docs: '📄',
  article: '📝',
  course: '🎓',
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle }) => {
  const [expanded, setExpanded] = useState(false);

  const categoryStyle =
    categoryColors[task.skillCategory] ?? 'bg-gray-100 text-gray-700 border-gray-200';

  return (
    <motion.div
      layout
      className={`rounded-xl border p-4 transition-all duration-200 ${
        task.completed
          ? 'bg-gray-50 border-gray-200 opacity-70'
          : 'bg-white border-gray-200 hover:border-orange hover:shadow-md'
      }`}
    >
      {/* Top row */}
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className="mt-0.5 flex-shrink-0 focus:outline-none"
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-150 ${
              task.completed
                ? 'border-success bg-success text-white'
                : 'border-gray-300 hover:border-orange'
            }`}
          >
            {task.completed && (
              <svg className="w-3 h-3 fill-current" viewBox="0 0 12 12">
                <path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h4
              className={`font-semibold text-sm ${
                task.completed ? 'line-through text-gray-400' : 'text-navy'
              }`}
            >
              {task.title}
            </h4>
          </div>

          <div className="flex flex-wrap gap-2 mb-2">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${categoryStyle}`}
            >
              {task.skillCategory}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                priorityColors[task.priority]
              }`}
            >
              {task.priority}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-gray-500">
              ⏱ {task.estimatedHours}
            </span>
          </div>

          {/* Expand/collapse */}
          <button
            onClick={() => setExpanded((p) => !p)}
            className="text-xs text-orange hover:underline focus:outline-none"
          >
            {expanded ? '▲ Hide details' : '▼ Show details & resources'}
          </button>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pl-8">
              <p className="text-sm text-gray-600 mb-3">{task.description}</p>

              {task.resources.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Resources
                  </p>
                  <ul className="space-y-1">
                    {task.resources.map((res, idx) => (
                      <li key={idx}>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-orange hover:underline"
                        >
                          <span>{resourceIcons[res.type]}</span>
                          {res.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TaskCard;
