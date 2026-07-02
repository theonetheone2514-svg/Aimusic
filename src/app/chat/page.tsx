"use client";

import { useEffect, useRef, useState } from "react";
import { api, ChatAction } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  links?: ChatAction[]; // URLs the backend wanted opened, shown as fallback buttons if window.open() got popup-blocked
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "สวัสดีค่ะ พิมพ์มาคุยกับผักกาดได้เลยนะคะ" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [userName, setUserName] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.user().then((u) => setUserName(u.name)).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Try to open each URL the backend asked for. Since this runs right
  // after `await api.chat(...)`, most browsers still treat it as
  // user-initiated (it started from a click/Enter) and allow window.open.
  // If a popup blocker kicks in anyway, window.open returns null -- in
  // that case we fall back to rendering a clickable link/button in the
  // chat bubble instead, so the user can still get there with one tap.
  const openActions = (actions?: ChatAction[]): ChatAction[] => {
    if (!actions || actions.length === 0) return [];
    const blocked: ChatAction[] = [];
    for (const action of actions) {
      if (action.type === "open_url") {
        const win = window.open(action.url, "_blank", "noopener,noreferrer");
        if (!win) blocked.push(action);
      }
    }
    return blocked;
  };

  const send = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);
    try {
      const res = await api.chat(text);
      const blockedLinks = openActions(res.actions);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.response,
          links: blockedLinks.length > 0 ? blockedLinks : undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "ขออภัยค่ะ ไม่สามารถเชื่อมต่อ AI ได้ในขณะนี้",
        },
      ]);
    }
    setSending(false);
  };

  return (
    <div className="max-w-lg mx-auto p-4 h-full flex flex-col">
      <div className="pt-4 pb-2">
        <h1 className="text-2xl font-bold text-primary">♡ คุยกับผักกาด</h1>
        <p className="text-muted text-sm">
          {userName ? `คุณ${userName}` : "พิมพ์"}พิมพ์มาคุยกันได้เลยค่ะ
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-thin py-2">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-primary text-black rounded-br-md"
                  : "bg-card border border-border rounded-bl-md"
              }`}
            >
              {msg.role === "assistant" && (
                <span className="text-primary text-xs font-medium mr-1">
                  ผักกาด
                </span>
              )}
              {msg.content}
              {msg.links && msg.links.length > 0 && (
                <div className="mt-2 flex flex-col gap-1.5">
                  {msg.links.map((link, j) => (
                    <a
                      key={j}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                    >
                      🔗 เปิดลิงก์นี้ค่ะ
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-2.5">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce [animation-delay:0.1s]" />
                <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce [animation-delay:0.2s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-card rounded-2xl p-2 border border-border flex gap-2 mt-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="พิมพ์ข้อความ..."
          className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
        />
        <button
          onClick={send}
          disabled={sending || !input.trim()}
          className="bg-primary text-black w-10 h-10 rounded-xl flex items-center justify-center hover:bg-primary-hover disabled:opacity-50 transition-all"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
