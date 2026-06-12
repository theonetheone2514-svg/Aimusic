"use client";

import { useEffect, useState } from "react";
import { api, TodoItem } from "@/lib/api";

export default function TodosPage() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () =>
    api.todos().then((d) => setTodos(d.todos)).catch(console.error);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const addTodo = async () => {
    if (!input.trim()) return;
    setSaving(true);
    try {
      await api.createTodo(input.trim());
      setInput("");
      await load();
    } catch (e: unknown) {
      console.error(e);
    }
    setSaving(false);
  };

  const deleteTodo = async (text: string) => {
    try {
      await api.deleteTodo(text);
      await load();
    } catch (e: unknown) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      <div className="pt-4">
        <h1 className="text-2xl font-bold text-primary">☐ งานที่ต้องทำ</h1>
        <p className="text-muted text-sm">เพิ่มและจัดการรายการ</p>
      </div>

      {/* Add Form */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="พิมพ์รายการที่ต้องทำ..."
            className="flex-1 bg-secondary rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/50"
          />
          <button
            onClick={addTodo}
            disabled={saving || !input.trim()}
            className="bg-primary text-black px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-hover disabled:opacity-50 transition-all"
          >
            {saving ? "..." : "เพิ่ม"}
          </button>
        </div>
      </div>

      {/* Todo List */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        {loading ? (
          <div className="text-center py-8 text-muted animate-pulse-soft">
            กำลังโหลด...
          </div>
        ) : todos.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <div className="text-3xl mb-2">✓</div>
            <p className="text-sm">ไม่มีงานที่ต้องทำเลยค่ะ</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo, i) => (
              <li
                key={i}
                className="flex items-center gap-3 bg-secondary/50 rounded-xl px-3 py-2.5 group"
              >
                <button
                  onClick={() => deleteTodo(todo.text)}
                  className="w-5 h-5 rounded-full border-2 border-muted flex items-center justify-center text-xs hover:border-primary hover:text-primary transition-colors flex-shrink-0"
                >
                  ✓
                </button>
                <span className="text-sm flex-1">{todo.text}</span>
                <button
                  onClick={() => deleteTodo(todo.text)}
                  className="text-muted hover:text-accent text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ลบ
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
