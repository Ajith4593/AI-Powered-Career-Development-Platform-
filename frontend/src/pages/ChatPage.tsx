import React, { useEffect, useRef, useState } from 'react';
import { Plus, Send, Trash2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { chatApi } from '@/services/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/Button';
import MessageBubble, { type Message } from '@/components/chat/MessageBubble';
import TypingIndicator from '@/components/chat/TypingIndicator';
import type { Conversation } from '@/types';

const SUGGESTED_QUESTIONS = [
  'Which career is suitable for me?',
  'What should I learn next?',
  'How can I become a Python developer?',
  'Explain my skill gaps',
  'Suggest a beginner project',
];

export default function ChatPage() {
  const { user, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const initials = (user?.full_name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    chatApi
      .getConversations()
      .then((list) => {
        setConversations(list);
        if (list.length > 0) {
          setActiveId(list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    chatApi
      .getMessages(activeId)
      .then((msgs) => {
        setMessages(
          msgs.map((m) => ({
            id: String(m.id),
            role: m.role,
            content: m.content,
            timestamp: new Date(m.created_at),
          }))
        );
      })
      .catch(() => {});
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleNewChat = async () => {
    try {
      const convo = await chatApi.createConversation('New Conversation');
      setConversations((prev) => [convo, ...prev]);
      setActiveId(convo.id);
      setMessages([]);
    } catch {
      toast.error('Could not create new chat.');
    }
  };

  const handleDeleteChat = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await chatApi.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
      toast.success('Conversation deleted');
    } catch {
      toast.error('Failed to delete conversation.');
    }
  };

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    setInput('');
    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);

    try {
      let convoId = activeId;
      if (!convoId) {
        const convo = await chatApi.createConversation(text.slice(0, 40));
        setConversations((prev) => [convo, ...prev]);
        convoId = convo.id;
        setActiveId(convo.id);
      }

      const aiReply = await chatApi.sendMessage(convoId, text);
      setMessages((prev) => [
        ...prev,
        {
          id: String(aiReply.id),
          role: 'assistant',
          content: aiReply.content,
          timestamp: new Date(aiReply.created_at),
        },
      ]);
    } catch {
      toast.error('AI Mentor is temporarily unavailable.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AppLayout
      pageTitle="Career Mentor AI"
      currentPath="/chat"
      user={{ name: user?.full_name || 'Student', email: user?.email || '', initials }}
      onLogout={logout}
    >
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-card border border-brand-border overflow-hidden grid md:grid-cols-4 h-[calc(100vh-8.5rem)] min-h-[480px]">
        {/* Conversations Sidebar */}
        <div className="hidden md:flex flex-col border-r border-brand-border bg-cream/40 min-h-0 overflow-hidden">
          <div className="p-4 border-b border-brand-border shrink-0">
            <Button fullWidth size="sm" onClick={handleNewChat} leftIcon={<Plus size={16} />}>
              New Chat
            </Button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1.5">
            {conversations.length === 0 ? (
              <p className="text-xs text-text-secondary text-center py-6">No conversations yet</p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-colors ${
                    activeId === c.id
                      ? 'bg-navy text-white font-medium'
                      : 'text-navy hover:bg-white'
                  }`}
                >
                  <span className="truncate pr-2">{c.title}</span>
                  <button
                    onClick={(e) => handleDeleteChat(c.id, e)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="md:col-span-3 flex flex-col h-full min-h-0 overflow-hidden">
          {/* Chat Header */}
          <div className="px-5 py-3.5 border-b border-brand-border flex items-center justify-between bg-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-navy text-white flex items-center justify-center">
                🤖
              </div>
              <div>
                <h2 className="font-bold text-navy text-sm">Career Mentor AI</h2>
                <p className="text-xs text-success flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-success inline-block" />
                  Online • Profile-aware guidance
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleNewChat}
                className="md:hidden px-2.5 py-1.5 rounded-lg bg-orange text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus size={13} /> New
              </button>
              <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold flex items-center gap-1">
                <Sparkles size={12} /> AI Mentor
              </span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4 bg-cream/30">
            {messages.length === 0 ? (
              <div className="max-w-xl mx-auto text-center py-10 space-y-5">
                <div className="text-4xl">🤖</div>
                <div>
                  <h3 className="text-lg font-bold text-navy">
                    Hi {user?.full_name?.split(' ')[0] || 'there'}! I&apos;m Career Mentor AI.
                  </h3>
                  <p className="text-sm text-text-secondary mt-1">
                    I know your profile, skills, and goals — ask me anything about your tech career journey!
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-orange-400 text-xs font-medium text-navy transition-colors shadow-sm"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => <MessageBubble key={m.id} message={m} />)
            )}

            {sending && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <div className="p-4 border-t border-gray-100 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-2.5"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask Career Mentor AI anything..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500 resize-none"
              />
              <Button type="submit" disabled={!input.trim() || sending} leftIcon={<Send size={16} />}>
                Send
              </Button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
