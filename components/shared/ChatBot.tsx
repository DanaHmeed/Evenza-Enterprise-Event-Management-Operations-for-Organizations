"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { BotMessageSquare } from "lucide-react";
import { usePathname } from "next/navigation";

const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

export default function ChatBot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  if (/^\/(sign-in|sign-up|forgot-password)(\/|$)/.test(pathname)) return null;

  return (
    <>
      {initialized && <ChatPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />}
      {/* Floating Button */}
      <button
        className="chat-trigger"
        onClick={() => {
          setInitialized(true);
          setIsOpen((prev) => !prev);
        }}
        style={{
          position: "fixed",
          bottom: "var(--chat-offset, 24px)",
          insetInlineEnd: "var(--chat-end, clamp(12px, 4vw, 24px))",
          width: "var(--chat-size, 52px)",
          height: "var(--chat-size, 52px)",
          borderRadius: "14px",
          background: "#1a1a1a",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
          zIndex: 9999,
          transition: "transform 0.15s ease, box-shadow 0.15s ease",
          fontFamily: "Rubik, sans-serif",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.06)";
          e.currentTarget.style.boxShadow = "0 6px 24px rgba(0,0,0,0.24)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.18)";
        }}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ) : (
          <BotMessageSquare size={26} color="#fff" />
        )}
      </button>

    </>
  );
}
