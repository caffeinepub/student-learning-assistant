import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import { BookOpen, RotateCcw, Send, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Message } from "./backend.d";
import { useAskQuestion } from "./hooks/useQueries";

const SUBJECTS = [
  { name: "Math", emoji: "🔢", color: "#5B8DEF" },
  { name: "Science", emoji: "🔬", color: "#3BBF8A" },
  { name: "History", emoji: "🏛️", color: "#E07B39" },
  { name: "Language", emoji: "📝", color: "#C061D8" },
  { name: "Geography", emoji: "🌍", color: "#3BA8C8" },
  { name: "Art", emoji: "🎨", color: "#E05656" },
  { name: "Music", emoji: "🎵", color: "#8B6FDF" },
  { name: "Coding", emoji: "💻", color: "#2E7EC8" },
] as const;

const SUBJECT_STARTERS: Record<string, string[]> = {
  Math: [
    "How do I solve fractions? 🍕",
    "What is a prime number?",
    "Can you explain multiplication tables?",
    "How does long division work?",
  ],
  Science: [
    "Why is the sky blue?",
    "How do plants make food?",
    "What is gravity?",
    "How do volcanoes erupt? 🌋",
  ],
  History: [
    "Who built the pyramids?",
    "What caused World War I?",
    "Tell me about ancient Rome 🏛️",
    "What was the Renaissance?",
  ],
  Language: [
    "What is a noun vs. a verb?",
    "How do I write a good essay? ✍️",
    "What are metaphors and similes?",
    "How does punctuation work?",
  ],
  Geography: [
    "What are the seven continents?",
    "How are mountains formed? 🏔️",
    "What causes the seasons?",
    "Tell me about the Amazon rainforest",
  ],
  Art: [
    "What are the primary colors?",
    "What is perspective in drawing? 🎨",
    "Who was Leonardo da Vinci?",
    "What is impressionism?",
  ],
  Music: [
    "What are musical notes? 🎵",
    "How does rhythm work?",
    "What is the difference between major and minor keys?",
    "Tell me about famous composers",
  ],
  Coding: [
    "What is a variable in coding? 💻",
    "How does a loop work?",
    "What is the difference between HTML and CSS?",
    "What is an algorithm?",
  ],
};

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-base flex-shrink-0">
        🤖
      </div>
      <div className="bg-ai-bubble rounded-3xl rounded-bl-sm px-4 py-3 shadow-soft">
        <div className="flex gap-1.5 items-center h-5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full bg-primary/40 animate-dot-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      className={`flex items-end gap-2 mb-4 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-base flex-shrink-0">
          🤖
        </div>
      )}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-base flex-shrink-0">
          🧑‍🎓
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-3 shadow-soft text-[0.95rem] leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-user-bubble text-user-bubble-foreground rounded-3xl rounded-br-sm"
            : "bg-ai-bubble text-ai-bubble-foreground rounded-3xl rounded-bl-sm"
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}

function WelcomeScreen({
  subject,
  onStarter,
}: {
  subject: (typeof SUBJECTS)[number];
  onStarter: (q: string) => void;
}) {
  const starters = SUBJECT_STARTERS[subject.name] ?? [];
  return (
    <motion.div
      className="flex flex-col items-center justify-center h-full gap-6 px-4 text-center py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35 }}
      key={subject.name}
    >
      <div className="text-7xl mb-2 drop-shadow-sm">{subject.emoji}</div>
      <div>
        <h2 className="font-display text-3xl font-bold text-foreground mb-2">
          Let&apos;s learn {subject.name}! 🌟
        </h2>
        <p className="text-muted-foreground text-base max-w-sm">
          Ask me anything about {subject.name.toLowerCase()} — I&apos;m here to
          help you understand everything!
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md mt-2">
        {starters.map((q, i) => (
          <button
            type="button"
            key={q}
            onClick={() => onStarter(q)}
            data-ocid={`welcome.item.${i + 1}`}
            className="bg-card border border-border hover:border-primary/40 hover:bg-primary/5 transition-all rounded-2xl px-4 py-3 text-sm text-left text-foreground font-medium shadow-soft hover:shadow-card active:scale-[0.98]"
          >
            {q}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

function useScrollToBottom(deps: unknown[]) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps); // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll-on-change
  return bottomRef;
}

export default function App() {
  const [selectedSubject, setSelectedSubject] = useState<
    (typeof SUBJECTS)[number]
  >(SUBJECTS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const askMutation = useAskQuestion();
  const isThinking = askMutation.isPending;

  const bottomRef = useScrollToBottom([messages, isThinking]);

  const handleSubjectChange = (subject: (typeof SUBJECTS)[number]) => {
    if (subject.name === selectedSubject.name) return;
    setSelectedSubject(subject);
    setMessages([]);
    setInput("");
  };

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isThinking) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
      };

      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      setInput("");

      const apiMessages: Message[] = nextMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      askMutation.mutate(
        { subject: selectedSubject.name, messages: apiMessages },
        {
          onSuccess: (response) => {
            const aiMsg: ChatMessage = {
              id: crypto.randomUUID(),
              role: "assistant",
              content: response,
            };
            setMessages((prev) => [...prev, aiMsg]);
          },
          onError: () => {
            toast.error("Oops! Something went wrong. Please try again! 😅");
          },
        },
      );
    },
    [messages, isThinking, selectedSubject, askMutation],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <Toaster richColors position="top-center" />

      {/* Header */}
      <header className="flex-shrink-0 bg-card border-b border-border shadow-soft">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl shadow-soft"
            style={{ background: "oklch(0.52 0.22 255 / 0.12)" }}
          >
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="font-display font-bold text-xl text-foreground leading-tight">
              Study Buddy
            </h1>
            <p className="text-xs text-muted-foreground">
              Your personal learning assistant ✨
            </p>
          </div>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground gap-1.5 rounded-xl"
              onClick={() => setMessages([])}
              data-ocid="chat.secondary_button"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="text-xs">New chat</span>
            </Button>
          )}
        </div>

        {/* Subject Selector */}
        <div className="max-w-3xl mx-auto px-4 pb-3">
          <div
            className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
            role="tablist"
            aria-label="Subject selector"
          >
            {SUBJECTS.map((subject) => {
              const isActive = subject.name === selectedSubject.name;
              return (
                <button
                  type="button"
                  key={subject.name}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSubjectChange(subject)}
                  data-ocid="subject.tab"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
                    isActive
                      ? "text-white shadow-card"
                      : "bg-card border border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                  }`}
                  style={isActive ? { background: subject.color } : undefined}
                >
                  <span>{subject.emoji}</span>
                  <span>{subject.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-hidden max-w-3xl w-full mx-auto flex flex-col">
        <ScrollArea className="flex-1 px-4 pt-4">
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              <WelcomeScreen
                key={selectedSubject.name}
                subject={selectedSubject}
                onStarter={(q) => sendMessage(q)}
              />
            ) : (
              <motion.div
                key="messages"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pb-4"
              >
                {messages.map((msg) => (
                  <ChatBubble key={msg.id} message={msg} />
                ))}
                {isThinking && <TypingIndicator />}
                <div ref={bottomRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </ScrollArea>

        {/* Thinking label */}
        <AnimatePresence>
          {isThinking && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="px-4 pb-1"
            >
              <p
                className="text-xs text-primary font-medium"
                data-ocid="chat.loading_state"
              >
                Study Buddy is thinking... 💭
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Area */}
        <div className="flex-shrink-0 border-t border-border bg-card px-4 py-3">
          <div className="flex items-center gap-3 bg-background border border-border rounded-2xl px-4 py-2 shadow-soft focus-within:border-primary/50 focus-within:shadow-card transition-all">
            <BookOpen className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isThinking}
              placeholder={`Ask about ${selectedSubject.name.toLowerCase()}...`}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50 min-w-0"
              data-ocid="chat.input"
              aria-label="Ask a question"
            />
            <Button
              size="icon"
              className="rounded-xl w-8 h-8 flex-shrink-0"
              disabled={!input.trim() || isThinking}
              onClick={() => sendMessage(input)}
              data-ocid="chat.submit_button"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            Ask anything — no question is too silly! 🌈
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="flex-shrink-0 bg-card border-t border-border py-2">
        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
