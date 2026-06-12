"use client";

import { useEffect, useState } from "react";
import { api, Status } from "@/lib/api";

export default function CameraPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .status()
      .then(setStatus)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-lg mx-auto p-4 space-y-4">
      <div className="pt-4">
        <h1 className="text-2xl font-bold text-primary">◉ กล้องวงจรปิด</h1>
        <p className="text-muted text-sm">
          ดูภาพจากกล้องหลังบ้านแบบ Real-time
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin-slow text-4xl">◉</div>
        </div>
      ) : !status?.camera_available ? (
        <div className="bg-card rounded-2xl p-8 border border-border text-center">
          <div className="text-5xl mb-4">📹</div>
          <h2 className="text-lg font-semibold mb-2">กล้องไม่พร้อมใช้งาน</h2>
          <p className="text-muted text-sm">
            กล้อง IP Camera ยังไม่ได้เชื่อมต่อ หรือระบบกล้องไม่ได้รันอยู่
          </p>
          <p className="text-muted text-xs mt-4">
            เปิดกล้องด้วยคำสั่งเสียง "ดูกล้อง" ก่อนนะคะ
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-card rounded-2xl overflow-hidden border border-border">
            <div className="bg-secondary p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse-soft" />
                <span className="text-sm font-medium">หลังบ้าน - สด</span>
              </div>
              <span className="text-xs text-muted">YOLOv8 กำลังตรวจจับ</span>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              <img
                src={`http://localhost:5757/api/camera/feed`}
                alt="Camera Feed"
                className="w-full h-full object-contain"
                id="camera-feed"
                onError={(e) => {
                  const img = e.currentTarget;
                  img.style.display = "none";
                  const placeholder = document.getElementById("camera-placeholder");
                  if (placeholder) placeholder.classList.remove("hidden");
                }}
              />
              <div id="camera-placeholder" className="hidden text-muted text-sm">
                กำลังเชื่อมต่อสตรีมกล้อง...
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-4 border border-border">
            <h2 className="text-sm font-semibold text-muted mb-2">
              อ็อบเจกต์ที่ตรวจจับได้
            </h2>
            <div className="flex gap-3 text-xs">
              <span className="bg-secondary px-3 py-1.5 rounded-full flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" /> คน
              </span>
              <span className="bg-secondary px-3 py-1.5 rounded-full flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" /> นก
              </span>
              <span className="bg-secondary px-3 py-1.5 rounded-full flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-yellow-500" /> แมว
              </span>
              <span className="bg-secondary px-3 py-1.5 rounded-full flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-500" /> หมา
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
