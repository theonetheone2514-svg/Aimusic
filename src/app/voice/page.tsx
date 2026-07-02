"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatAction } from "@/lib/api";

type State = "idle" | "recording" | "processing" | "done" | "error";

export default function VoicePage() {
  const [state, setState] = useState<State>("idle");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [hasAudio, setHasAudio] = useState(false);
  const [links, setLinks] = useState<ChatAction[]>([]); // URLs blocked by the popup blocker, shown as tappable fallback

  const spaceDownRef = useRef(false);
  const recordingRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const wsUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace(/^http/, "ws") +
    "/ws/transcribe";

  // Try to open each URL the backend asked for (play_song / open_website /
  // search_youtube tool calls). The backend itself never opens a browser
  // (see ai_core.AIEngine(open_browser_locally=False) in api_server.py) --
  // that's this page's job. If the popup blocker intercepts a call,
  // window.open() returns null; we surface those as clickable links
  // instead so the user can still get there with one tap.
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

  const startRecording = useCallback(async () => {
    if (recordingRef.current) return;
    recordingRef.current = true;

    gainRef.current?.disconnect();
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    wsRef.current?.close();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (ctxRef.current?.state !== "closed") ctxRef.current?.close().catch(() => {});

    setTranscript("");
    setResponse("");
    setError("");
    setHasAudio(false);
    setLinks([]);
    setState("recording");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const gain = ctx.createGain();
      gain.gain.value = 0;
      gainRef.current = gain;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ sampleRate: ctx.sampleRate }));

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const input = e.inputBuffer.getChannelData(0);
          const int16 = new Int16Array(input.length);
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]));
            int16[i] = s < 0 ? s * 32768 : s * 32767;
          }
          ws.send(int16.buffer);
        };

        source.connect(processor);
        processor.connect(gain);
        gain.connect(ctx.destination);
      };

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === "transcript") {
          setTranscript(msg.text);
        } else if (msg.type === "response") {
          setResponse(msg.text);
          const blockedLinks = openActions(msg.actions);
          setLinks(blockedLinks);
          if (msg.audio) {
            setHasAudio(true);
            if (audioRef.current) {
              audioRef.current.src = `data:audio/mp3;base64,${msg.audio}`;
              audioRef.current.play().catch((err) => {
                console.error("Audio play error:", err);
                setError("เบราว์เซอร์บล็อกการเล่นเสียง คลิกที่หน้าเว็บก่อนพูด");
              });
            }
          }
          setState("done");
        } else if (msg.type === "error") {
          setError(msg.text);
          setState("error");
        }
      };

      ws.onerror = () => {
        setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
        setState("error");
      };
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "ไมโครโฟนไม่พร้อมใช้งาน");
      setState("error");
    }
  }, [wsUrl]);

  const stopRecording = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(new TextEncoder().encode("END"));
    }

    gainRef.current?.disconnect();
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    streamRef.current?.getTracks().forEach((t) => t.stop());

    if (ctxRef.current?.state !== "closed") {
      ctxRef.current?.close().catch(() => {});
    }

    recordingRef.current = false;

    if (state === "recording") {
      setState("processing");
    }
  }, [state]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      if (state === "idle" || state === "done" || state === "error") {
        if (!audioRef.current) {
          audioRef.current = new Audio();
          audioRef.current.volume = 1;
        }
        startRecording();
      }
    },
    [state, startRecording],
  );

  const isPressed = state === "recording";
  const canTalk = state === "idle" || state === "done" || state === "error";

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      if (state === "recording") {
        stopRecording();
      }
    },
    [state, stopRecording],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.code === "Space" && !spaceDownRef.current && !e.repeat) {
        e.preventDefault();
        spaceDownRef.current = true;
        if (canTalk) {
          if (!audioRef.current) {
            audioRef.current = new Audio();
            audioRef.current.volume = 1;
          }
          startRecording();
        }
      }
    },
    [canTalk, startRecording],
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        spaceDownRef.current = false;
        if (state === "recording") stopRecording();
      }
    },
    [state, stopRecording],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  return (
    <div className="max-w-lg mx-auto p-4 h-full flex flex-col items-center justify-center gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-primary mb-1">คุยด้วยเสียง</h1>
        <p className="text-muted text-sm">กดปุ่มค้างไว้ พูด แล้วปล่อย</p>
      </div>

      <button
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className={`relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-200 select-none touch-none
          ${
            isPressed
              ? "bg-accent scale-90 shadow-[0_0_60px_rgba(244,114,182,0.4)]"
              : canTalk
                ? "bg-primary/20 hover:bg-primary/30 active:scale-95"
                : "bg-secondary cursor-default"
          }`}
      >
        {isPressed && (
          <>
            <span className="absolute inset-0 rounded-full border-2 border-accent animate-ping opacity-75" />
            <span className="absolute inset-2 rounded-full border border-accent/50 animate-ping opacity-50 [animation-delay:0.3s]" />
          </>
        )}

        <span className="text-5xl relative z-10 select-none">
          {isPressed ? "🔊" : state === "processing" ? "⏳" : "🎤"}
        </span>
      </button>

      <p className="text-sm text-muted">
        {state === "idle" && "กดค้างเพื่อพูด"}
        {state === "recording" && "กำลังฟัง... พูดได้เลย"}
        {state === "processing" && "กำลังประมวลผล..."}
        {state === "done" && (hasAudio ? "พูดอีกครั้ง? กดปุ่มด้านบน" : "พูดอีกครั้ง? กดปุ่มด้านบน (ไม่มีเสียงตอบ)")}
        {state === "error" && "กดลองอีกครั้ง"}
      </p>

      {transcript && (
        <div className="w-full bg-card rounded-2xl p-4 border border-border">
          <p className="text-xs text-muted mb-1">คุณพูด:</p>
          <p className="text-foreground">{transcript}</p>
        </div>
      )}

      {response && (
        <div className="w-full bg-card rounded-2xl p-4 border border-primary/30">
          <p className="text-xs text-primary font-medium mb-1">ผักกาด:</p>
          <p className="text-foreground">{response}</p>
          {links.length > 0 && (
            <div className="mt-2 flex flex-col gap-1.5">
              {links.map((link, i) => (
                <a
                  key={i}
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
      )}

      {error && (
        <div className="w-full bg-card rounded-2xl p-4 border border-red-500/30">
          <p className="text-xs text-red-400 mb-1">เกิดข้อผิดพลาด:</p>
          <p className="text-red-300">{error}</p>
        </div>
      )}

      {response && !hasAudio && (
        <p className="text-xs text-muted text-center">
          (ไม่ได้รับเสียงจากระบบ — แสดงแค่ข้อความ)
        </p>
      )}

      <p className="text-xs text-muted text-center">
        หรือกด Space bar ค้างเพื่อพูด
      </p>
    </div>
  );
}
