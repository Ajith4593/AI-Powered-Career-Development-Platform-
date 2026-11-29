import React from 'react';
import { motion } from 'framer-motion';

const TypingIndicator: React.FC = () => {
  const dotVariants = {
    start: { y: 0 },
    end: { y: -6 },
  };

  const containerVariants = {
    start: { transition: { staggerChildren: 0.15 } },
    end: { transition: { staggerChildren: 0.15 } },
  };

  return (
    <div className="flex items-end gap-2">
      {/* Bot avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-navy flex items-center justify-center text-sm shadow">
        🤖
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
        <motion.div
          className="flex items-center gap-1 h-4"
          variants={containerVariants}
          initial="start"
          animate="end"
        >
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 rounded-full bg-gray-400 inline-block"
              variants={dotVariants}
              transition={{
                duration: 0.4,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default TypingIndicator;
