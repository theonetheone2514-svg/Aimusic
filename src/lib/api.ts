const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5757";

async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API Error");
  }
  return res.json();
}

export interface Status {
  user_name: string;
  liked_songs_count: number;
  pending_todos_count: number;
  camera_available: boolean;
  groq_available: boolean;
  server_time: string;
}

export interface Weather {
  city: string;
  temp: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
}

export interface OilPrice {
  diesel: number;
  e20: number;
  gas95: number;
  updated: string;
}

export interface TimeInfo {
  time: string;
  day: string;
  date: string;
  month: string;
  year: number;
  iso: string;
}

export interface LikedSongs {
  songs: string[];
  count: number;
}

export interface History {
  history: string[];
}

export interface TodoItem {
  raw: string;
  text: string;
}

export interface DueTodo {
  raw: string;
  text: string;
  remind_time: string;
}

export interface DueTodos {
  todos: DueTodo[];
}

export interface Todos {
  todos: TodoItem[];
  count: number;
}

// A side-effect the backend wants the user's own browser to perform.
// Currently only "open_url" is emitted (e.g. from play_song, open_website,
// search_youtube tool calls) -- the backend deliberately does NOT open a
// browser on itself (see ai_core.AIEngine(open_browser_locally=False) in
// api_server.py), since that machine may not be the one the user is
// looking at. It's the frontend's job to actually open these.
export interface ChatAction {
  type: "open_url";
  url: string;
}

export interface ChatResponse {
  response: string;
  user_name: string;
  actions?: ChatAction[];
}

export const api = {
  status: () => fetchAPI<Status>("/api/status"),
  weather: () => fetchAPI<Weather>("/api/weather"),
  oilPrice: () => fetchAPI<OilPrice>("/api/oil-price"),
  time: () => fetchAPI<TimeInfo>("/api/time"),
  likedSongs: () => fetchAPI<LikedSongs>("/api/music/liked"),
  history: (limit = 10) => fetchAPI<History>(`/api/music/history?limit=${limit}`),
  saveSong: (song_name: string, artist = "") =>
    fetchAPI<{ status: string }>("/api/music/liked", {
      method: "POST",
      body: JSON.stringify({ song_name, artist }),
    }),
  todos: () => fetchAPI<Todos>("/api/todos"),
  dueTodos: () => fetchAPI<DueTodos>("/api/todos/due"),
  createTodo: (text: string) =>
    fetchAPI<{ status: string }>("/api/todos", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
  deleteTodo: (id: string) =>
    fetchAPI<{ status: string }>(`/api/todos/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  markTodoDone: (raw: string) =>
    fetchAPI<{ status: string }>("/api/todos/mark-done", {
      method: "POST",
      body: JSON.stringify({ raw }),
    }),
  chat: (message: string) =>
    fetchAPI<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  summary: () => fetchAPI<{ summary: string }>("/api/memory/summary"),
  user: () => fetchAPI<{ name: string }>("/api/user"),
};
