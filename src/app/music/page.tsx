"use client";

import { useEffect, useState } from "react";
import { api, LikedSongs, History } from "@/lib/api";

export default function MusicPage() {
  const [liked, setLiked] = useState<LikedSongs | null>(null);
  const [history, setHistory] = useState<History | null>(null);
  const [songInput, setSongInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.likedSongs().then(setLiked).catch(console.error);
    api.history().then(setHistory).catch(console.error);
  }, []);

  const saveSong = async () => {
    if (!songInput.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      await api.saveSong(songInput.trim());
      setMessage("✅ บันทึกเพลงแล้ว");
      setSongInput("");
      const updated = await api.likedSongs();
      setLiked(updated);
    } catch (e: unknown) {
      setMessage(e instanceof Error ? e.message : "❌ เกิดข้อผิดพลาด");
    }
    setSaving(false);
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      <div className="pt-4">
        <h1 className="text-2xl font-bold text-primary">♫ เพลง</h1>
        <p className="text-muted text-sm">เพลงที่ชอบและประวัติการฟัง</p>
      </div>

      {/* Save Song */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        <h2 className="text-sm font-semibold text-muted mb-2">บันทึกเพลงที่ชอบ</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={songInput}
            onChange={(e) => setSongInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveSong()}
            placeholder="ชื่อเพลง..."
            className="flex-1 bg-secondary rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/50"
          />
          <button
            onClick={saveSong}
            disabled={saving || !songInput.trim()}
            className="bg-primary text-black px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-hover disabled:opacity-50 transition-all"
          >
            {saving ? "..." : "บันทึก"}
          </button>
        </div>
        {message && (
          <p className="text-xs mt-2 text-primary">{message}</p>
        )}
      </div>

      {/* Liked Songs */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        <h2 className="text-sm font-semibold text-muted mb-3">
          เพลงที่ชอบ ({liked?.count ?? 0})
        </h2>
        {liked?.songs && liked.songs.length > 0 ? (
          <ul className="space-y-2">
            {liked.songs.map((song, i) => (
              <li
                key={i}
                className="flex items-center gap-3 text-sm bg-secondary/50 rounded-xl px-3 py-2"
              >
                <span className="text-primary">♫</span>
                <span>{song}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted text-sm text-center py-4">
            ยังไม่มีเพลงที่ชอบ ลองเปิดเพลงแล้วบอกว่า "ชอบเพลงนี้" นะคะ
          </p>
        )}
      </div>

      {/* History */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        <h2 className="text-sm font-semibold text-muted mb-3">
          ประวัติการฟังล่าสุด
        </h2>
        {history?.history && history.history.length > 0 ? (
          <ul className="space-y-2">
            {[...history.history].reverse().map((entry, i) => (
              <li
                key={i}
                className="text-xs bg-secondary/50 rounded-xl px-3 py-2 text-muted"
              >
                {entry.replace("- ", "").replace("|", "·")}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted text-sm text-center py-4">
            ยังไม่มีประวัติการฟัง
          </p>
        )}
      </div>
    </div>
  );
}
