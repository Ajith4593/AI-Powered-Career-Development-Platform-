import React from 'react';
import { Check } from 'lucide-react';

interface SkillChipProps {
  name: string;
  selected: boolean;
  proficiency?: string;
  onToggle: () => void;
}

export const SkillChip: React.FC<SkillChipProps> = ({
  name,
  selected,
  proficiency,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition-all ${
        selected
          ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
          : 'bg-white text-navy border-gray-200 hover:border-orange-300 hover:bg-orange-50/50'
      }`}
    >
      {selected && <Check size={14} />}
      <span>{name}</span>
      {selected && proficiency && (
        <span className="ml-1 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/20">
          {proficiency}
        </span>
      )}
    </button>
  );
};
