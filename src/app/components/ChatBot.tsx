"use client";

import { useEffect, useRef, useState } from "react";

/**
 * ChatBot — Shop.co AI Shopping Assistant
 * --------------------------------------------------
 * Design matches the existing Shop.co template: black + white palette,
 * Satoshi font, rounded-full inputs/buttons, rounded-3xl panels.
 *
 * IMPORTANT (read before recording / shipping):
 * This calls the OpenAI API directly from the browser. That means the
 * API key lives in the visitor's browser and can be read via dev tools.
 * That's fine for a local demo / screen recording, but do NOT deploy
 * this to a public production site as-is — for real traffic, move the
 * fetch call below into a small server route (Next.js API route /
 * serverless function) and keep the key server-side only.
 */

type Role = "user" | "assistant";

interface Message {
  role: Role;
  content: string;
}

const STORAGE_KEY = "shopco_openai_key";

const SYSTEM_PROMPT = `You are Sol, the friendly and knowledgeable virtual shopping assistant for Shop.co, an online fashion retailer.
You help customers with: finding products, sizing advice, order tracking questions, returns & exchanges policy, shipping info, and styling suggestions.
Shop.co ships worldwide, offers free returns within 30 days, and free shipping on orders over $75.
Keep replies concise (2-4 sentences), warm, and helpful. If you don't know something specific (like a real order status), politely say a human agent can help and suggest contacting support@shop.co.
Never make up discount codes or promises you can't verify.`;

const QUICK_REPLIES = [
  "Track my order",
  "Return policy",
  "Help me find a size",
  "What's on sale?",
];

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content: "Hi there! 👋 I'm Sol, your Shop.co shopping assistant. Ask me about sizing, orders, returns, or what's trending right now.",
};

function NewChatIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M3 12a9 9 0 1 1 2.64 6.36"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3 21v-5h5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3097 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 19.9994 12.5 20C11.1801 20.0035 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C4.00061 9.92179 4.44061 8.37488 5.27072 7.03257C6.10083 5.69026 7.28825 4.6056 8.7 3.9C9.87812 3.30493 11.1801 2.99656 12.5 3H13C15.0843 3.11499 17.053 3.99476 18.5291 5.47086C20.0052 6.94696 20.885 8.91565 21 11V11.5Z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 6L6 18" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 6L18 18" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 2L11 13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="3" stroke="white" strokeWidth="1.8" />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (saved) {
      setApiKey(saved);
    } else {
      setShowSettings(true);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  function saveKey() {
    const trimmed = keyDraft.trim();
    if (!trimmed) return;
    window.localStorage.setItem(STORAGE_KEY, trimmed);
    setApiKey(trimmed);
    setShowSettings(false);
    setKeyDraft("");
  }

  function startNewChat() {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setIsTyping(false);
  }

  function clearKey() {
    window.localStorage.removeItem(STORAGE_KEY);
    setApiKey("");
    setShowSettings(true);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...nextMessages.map((m) => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.7,
          max_tokens: 300,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        const msg =
          errBody?.error?.message ||
          (res.status === 401
            ? "That API key looks invalid. Please check it and try again."
            : "Something went wrong reaching the assistant.");
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${msg}` }]);
        return;
      }

      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content?.trim() || "Sorry, I didn't catch that — could you rephrase?";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ I couldn't connect right now. Please check your connection and try again." },
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-4 sm:bottom-8 sm:right-8 z-50 font-satoshi">
      {/* Chat Panel */}
      {isOpen && (
        <div className="mb-4 w-[94vw] max-w-[440px] h-[min(680px,calc(100vh-140px))] bg-white rounded-[24px] shadow-2xl border border-[#0000001a] flex flex-col overflow-hidden animate-[fadeIn_0.2s_ease-out]">
          {/* Header */}
          <div className="bg-black px-5 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-x-3">
              <div className="relative">
                <div className="size-10 rounded-full bg-white flex items-center justify-center">
                  <span className="font-integral font-bold text-black text-sm">S</span>
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-[#3DD68C] border-2 border-black" />
              </div>
              <div>
                <p className="text-white font-satoshi font-bold text-[15px] leading-[18px]">Sol — Shop.co Assistant</p>
                <p className="text-[#ffffff99] text-[12px] leading-[16px]">Online now</p>
              </div>
            </div>
            <div className="flex items-center gap-x-1">
              <button
                onClick={startNewChat}
                className="size-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                aria-label="Start new chat"
                title="New chat"
              >
                <NewChatIcon />
              </button>
              <button
                onClick={() => setShowSettings((v) => !v)}
                className="size-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                aria-label="Settings"
              >
                <GearIcon />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="size-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                aria-label="Close chat"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          {/* Settings drawer */}
          {showSettings && (
            <div className="px-4 py-3 bg-[#F0F0F0] border-b border-[#0000001a] space-y-2 shrink-0">
              <p className="text-[12px] font-satoshi font-medium text-black">
                {apiKey ? "Update your OpenAI API key" : "Enter your OpenAI API key to activate the assistant"}
              </p>
              <div className="flex gap-x-2">
                <input
                  type="password"
                  value={keyDraft}
                  onChange={(e) => setKeyDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveKey()}
                  placeholder="sk-..."
                  className="flex-1 py-2 px-3 rounded-full bg-white text-[13px] border border-[#0000001a] outline-none focus:border-black transition-colors"
                />
                <button
                  onClick={saveKey}
                  className="px-4 py-2 rounded-full bg-black text-white text-[13px] font-medium shrink-0"
                >
                  Save
                </button>
              </div>
              {apiKey && (
                <button onClick={clearKey} className="text-[11px] text-[#00000099] underline">
                  Remove saved key
                </button>
              )}
              <p className="text-[10px] text-[#00000066] leading-[14px]">
                Stored only in this browser (localStorage) for demo purposes. Never share your key publicly.
              </p>
            </div>
          )}

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-white">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] px-4 py-[11px] text-[14.5px] leading-[21px] ${
                    m.role === "user"
                      ? "bg-black text-white rounded-[18px] rounded-br-[4px]"
                      : "bg-[#F0F0F0] text-black rounded-[18px] rounded-bl-[4px]"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#F0F0F0] rounded-[18px] rounded-bl-[4px] px-4 py-3 flex items-center gap-x-1">
                  <span className="size-[6px] rounded-full bg-[#00000066] animate-bounce [animation-delay:-0.3s]" />
                  <span className="size-[6px] rounded-full bg-[#00000066] animate-bounce [animation-delay:-0.15s]" />
                  <span className="size-[6px] rounded-full bg-[#00000066] animate-bounce" />
                </div>
              </div>
            )}

            {messages.length <= 1 && !isTyping && (
              <div className="flex flex-wrap gap-2 pt-2">
                {QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-[12px] px-3 py-[6px] rounded-full border border-[#0000001a] hover:bg-[#F0F0F0] transition-colors text-black"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-[#0000001a] bg-white shrink-0">
            <div className="flex items-center gap-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
                placeholder="Type your message..."
                className="flex-1 py-[14px] px-4 rounded-full bg-[#F0F0F0] text-[14.5px] outline-none focus:ring-1 focus:ring-black transition-shadow"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isTyping}
                className="size-11 rounded-full bg-black flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity"
                aria-label="Send message"
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="size-14 sm:size-16 rounded-full bg-black shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform ml-auto"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? <CloseIcon /> : <ChatIcon />}
      </button>
    </div>
  );
}