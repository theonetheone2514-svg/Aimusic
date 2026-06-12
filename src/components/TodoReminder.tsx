"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, DueTodo } from "@/lib/api";

const CHECK_INTERVAL = 30000;

export default function TodoReminder() {
  const [notifications, setNotifications] = useState<DueTodo[]>([]);
  const notifiedRef = useRef<Set<string>>(new Set());

  const dismiss = useCallback((raw: string) => {
    setNotifications((prev) => prev.filter((n) => n.raw !== raw));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const check = async () => {
      try {
        const data = await api.dueTodos();
        const newTodos: DueTodo[] = [];

        for (const todo of data.todos) {
          if (!notifiedRef.current.has(todo.raw)) {
            notifiedRef.current.add(todo.raw);
            newTodos.push(todo);
          }
        }

        if (newTodos.length === 0) return;

        setNotifications((prev) => [...prev, ...newTodos]);

        for (const todo of newTodos) {
          api.markTodoDone(todo.raw).catch(() => {});
        }
      } catch {
      }
    };

    const id = setInterval(check, CHECK_INTERVAL);
    check();

    return () => clearInterval(id);
  }, []);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 inset-x-0 z-[100] flex flex-col gap-2 items-center pointer-events-none">
      {notifications.map((n) => (
        <div
          key={n.raw}
          className="pointer-events-auto max-w-sm w-full mx-4 bg-orange-900/90 border border-orange-500/50 text-orange-100 rounded-2xl px-4 py-3 shadow-lg backdrop-blur-md animate-in slide-in-from-top-2"
        >
          <div className="flex items-start gap-3">
            <span className="text-lg mt-0.5">⏰</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">ถึงเวลาแล้ว</p>
              <p className="text-xs text-orange-200/80 mt-0.5 line-clamp-2">
                {n.text.replace(/^\[.*?\]\s*/, "")}
              </p>
              {n.remind_time && (
                <p className="text-[10px] text-orange-300/60 mt-0.5">
                  ⏱ {n.remind_time}
                </p>
              )}
            </div>
            <button
              onClick={() => dismiss(n.raw)}
              className="text-orange-200/60 hover:text-orange-100 text-sm leading-none p-1"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
