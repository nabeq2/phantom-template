import React from "react";
import { Container } from "./ui/Container";

export const Header: React.FC = () => {
  return (
    <header className="bg-nordic-beige/80 backdrop-blur-sm sticky top-0 z-10 py-4 border-b border-nordic-sand/30">
      <Container>
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight text-nordic-roasted">
            E.<span className="text-nordic-accent">log</span>
          </h1>
          <div className="w-8 h-8 rounded-full bg-nordic-sand flex items-center justify-center">
            <span className="text-xs font-semibold text-nordic-roasted">JS</span>
          </div>
        </div>
      </Container>
    </header>
  );
};
