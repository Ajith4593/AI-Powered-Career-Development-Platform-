import React from 'react';
import { motion } from 'framer-motion';
import TaskCard, { RoadmapTask } from './TaskCard';

interface WeekSectionProps {
  weekNumber: number;
  theme: string;
  tasks: RoadmapTask[];
  onToggleTask: (id: string) => void;
}

const WeekSection: React.FC<WeekSectionProps> = ({ weekNumber, theme, tasks, onToggleTask }) => {
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllComplete = completedCount === totalCount && totalCount > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative pl-8"
    >
      {/* Timeline line */}
      <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gray-200" />

      {/* Timeline dot */}
      <div
        className={`absolute left-0.5 top-4 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
          isAllComplete
            ? 'bg-success border-success text-white'
            : 'bg-white border-orange'
        }`}
      >
        {isAllComplete ? (
          <svg className="w-3 h-3 fill-current" viewBox="0 0 12 12">
            <path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <span className="w-2 h-2 rounded-full bg-orange" />
        )}
      </div>

      {/* Week header */}
      <div className="mb-3">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-bold text-navy text-base">
            Week {weekNumber}: <span className="text-orange">{theme}</span>
          </h3>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {completedCount}/{totalCount} tasks
          </span>
          {isAllComplete && (
            <span className="text-xs bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full border border-success/20">
              ✓ Complete
            </span>
          )}
        </div>

        {/* Week progress bar */}
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-orange rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
          <span className="text-xs text-gray-500 w-8 text-right">{progressPct}%</span>
        </div>
      </div>

      {/* Task cards */}
      <div className="space-y-3 mb-6">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggle={onToggleTask} />
        ))}
      </div>
    </motion.div>
  );
};

export default WeekSection;
