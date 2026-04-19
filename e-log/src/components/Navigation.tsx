"use client";

import React from "react";
import { Container } from "./ui/Container";

interface NavigationProps {
  activeMode: "daily" | "lab";
  onModeChange: (mode: "daily" | "lab") => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeMode, onModeChange }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-nordic-white/90 backdrop-blur-md border-t border-nordic-sand/50 thumb-safe-bottom z-50">
      <Container>
        <div className="flex justify-around py-3">
          <button
            onClick={() => onModeChange("daily")}
            className={`flex flex-col items-center gap-1 transition-colors ${
              activeMode === "daily" ? "text-nordic-accent font-bold" : "text-nordic-muted"
            }`}
          >
            <div className={`w-12 h-1 rounded-full mb-1 ${activeMode === "daily" ? "bg-nordic-accent" : "bg-transparent"}`} />
            <span className="text-sm">Daily</span>
          </button>
          
          <button
            onClick={() => onModeChange("lab")}
            className={`flex flex-col items-center gap-1 transition-colors ${
              activeMode === "lab" ? "text-nordic-accent font-bold" : "text-nordic-muted"
            }`}
          >
            <div className={`w-12 h-1 rounded-full mb-1 ${activeMode === "lab" ? "bg-nordic-accent" : "bg-transparent"}`} />
            <span className="text-sm">Lab</span>
          </button>
        </div>
      </Container>
    </nav>
  );
};
