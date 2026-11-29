import React from 'react';
import { motion } from 'framer-motion';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface MessageBubbleProps {
  message: Message;
}

function formatContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];

  lines.forEach((line, lineIdx) => {
    // Bold formatting
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const formatted = parts.map((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={partIdx}>{part.slice(2, -2)}</strong>;
      }
      return <span key={partIdx}>{part}</span>;
    });

    if (line.startsWith('- ') || line.startsWith('• ')) {
      const str = line.slice(2);
      const subParts = str.split(/(\*\*[^*]+\*\*)/g);
      elements.push(
        <li key={lineIdx} className="ml-4 list-disc">
          {subParts.map((sp, si) =>
            sp.startsWith('**') && sp.endsWith('**') ? (
              <strong key={si}>{sp.slice(2, -2)}</strong>
            ) : (
              <span key={si}>{sp}</span>
            )
          )}
        </li>
      );
    } else if (line.startsWith('```') || line.startsWith('    ')) {
      elements.push(
        <pre
          key={lineIdx}
          className="my-1 rounded bg-navy px-3 py-2 font-mono text-xs text-cream overflow-x-auto"
        >
          {line.startsWith('```') ? line.slice(3) : line.slice(4)}
        </pre>
      );
    } else if (line.trim() === '') {
      elements.push(<br key={lineIdx} />);
    } else {
      elements.push(
        <p key={lineIdx} className="mb-1">
          {formatted}
        </p>
      );
    }
  });

  return <>{elements}</>;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const timeStr = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-navy flex items-center justify-center text-sm shadow">
          🤖
        </div>
      )}

      <div className={`flex flex-col max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'bg-orange text-white rounded-tr-none'
              : 'bg-white text-navy border border-gray-100 rounded-tl-none'
          }`}
        >
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <div className="prose prose-sm max-w-none">{formatContent(message.content)}</div>
          )}
        </div>
        <span className="text-xs text-gray-400 mt-1 px-1">{timeStr}</span>
      </div>
    </motion.div>
  );
};

export default MessageBubble;
