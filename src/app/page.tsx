"use client";

import { useEffect, useState } from "react";
import { api, Status, Weather, TimeInfo } from "@/lib/api";

export default function Dashboard() {
  const [status, setStatus] = useState<Status | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [time, setTime] = useState<TimeInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.status(), api.weather(), api.time()])
      .then(([s, w, t]) => {
        setStatus(s);
        setWeather(w);
        setTime(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!time) return;
    const id = setInterval(() => {
      setTime((prev) =>
        prev
          ? {
              ...prev,
              time: new Date().toLocaleTimeString("th-TH", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            }
          : prev
      );
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time === null]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin-slow text-4xl">♫</div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      {/* Header */}
      <div className="text-center pt-4 pb-2">
        <h1 className="text-2xl font-bold text-primary">
          สวัสดีค่ะคุณ{status?.user_name}
        </h1>
        <p className="text-muted text-sm mt-1">ผักกาดพร้อมช่วยเหลือคุณค่ะ</p>
      </div>

      {/* Time Card */}
      {time && (
        <div className="bg-card rounded-2xl p-5 border border-border text-center">
          <div className="text-4xl font-bold text-foreground">{time.time}</div>
          <div className="text-muted mt-1">
            {time.day}ที่ {time.date} {time.month} {time.year}
          </div>
        </div>
      )}

      {/* Weather Card */}
      {weather && (
        <div className="bg-card rounded-2xl p-5 border border-border flex items-center justify-between">
          <div>
            <div className="text-muted text-sm">{weather.city}</div>
            <div className="text-3xl font-bold mt-1">
              {weather.temp.toFixed(1)}°
            </div>
            <div className="text-muted text-sm mt-0.5">
              รู้สึกเหมือน {weather.feels_like.toFixed(1)}°
            </div>
            <div className="text-muted text-xs mt-1">
              ความชื้น {weather.humidity}%
            </div>
          </div>
          <div className="text-right">
            <div className="text-5xl">{getWeatherEmoji(weather.icon)}</div>
            <div className="text-muted text-sm mt-1">{weather.description}</div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      {status && (
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon="♫"
            label="เพลงที่ชอบ"
            value={status.liked_songs_count}
            href="/music"
          />
          <StatCard
            icon="☐"
            label="งานที่ต้องทำ"
            value={status.pending_todos_count}
            href="/todos"
          />
          <StatCard
            icon="♡"
            label="คุยกับผักกาด"
            value="พิมพ์แชท"
            href="/chat"
            isActive={status.groq_available}
          />
          <StatCard
            icon="◉"
            label="กล้องวงจรปิด"
            value={status.camera_available ? "พร้อม" : "ไม่พร้อม"}
            href="/camera"
            isActive={status.camera_available}
          />
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  href,
  isActive,
}: {
  icon: string;
  label: string;
  value: number | string;
  href: string;
  isActive?: boolean;
}) {
  return (
    <a
      href={href}
      className="bg-card rounded-2xl p-4 border border-border hover:border-primary/50 transition-all duration-200 active:scale-[0.97]"
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-muted text-xs">{label}</div>
      <div
        className={`text-lg font-bold mt-0.5 ${
          isActive === false ? "text-muted" : "text-foreground"
        }`}
      >
        {value}
      </div>
    </a>
  );
}

function getWeatherEmoji(icon: string): string {
  if (icon.includes("01")) return "☀️";
  if (icon.includes("02") || icon.includes("03")) return "⛅";
  if (icon.includes("04")) return "☁️";
  if (icon.includes("09") || icon.includes("10")) return "🌧️";
  if (icon.includes("11")) return "⛈️";
  if (icon.includes("13")) return "❄️";
  if (icon.includes("50")) return "🌫️";
  return "☀️";
}
