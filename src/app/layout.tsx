import type { Metadata } from "next";
import "./globals.css";
import TodoReminder from "@/components/TodoReminder";

export const metadata: Metadata = {
  title: "ผักกาด - Music AI Player",
  description: "ผู้ช่วย AI ส่วนตัว พร้อมเล่นเพลง ดูอากาศ และจัดการงาน",
};

const NAV_ITEMS = [
  { href: "/", label: "หน้าหลัก", icon: "◈" },
  { href: "/voice", label: "ไมค์", icon: "🎤" },
  { href: "/music", label: "เพลง", icon: "♫" },
  { href: "/todos", label: "งาน", icon: "☐" },
  { href: "/chat", label: "พิมพ์", icon: "♡" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" className="h-full">
      <body className="h-full flex flex-col bg-background text-foreground antialiased">
        <TodoReminder />
        <main className="flex-1 overflow-y-auto scrollbar-thin pb-20">
          {children}
        </main>
        <nav className="fixed bottom-0 inset-x-0 z-50 border-t border-border bg-background/95 backdrop-blur-md">
          <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-0.5 text-muted hover:text-primary transition-colors duration-200 text-xs"
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </nav>
      </body>
    </html>
  );
}
