import React from "react";

/**
 * Simulithic-inspired full-viewport horizontal rule with concave diamond
 * intersection markers aligned precisely to the two outer vertical frame rails.
 */
export function FrameRule({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`sim-rule-full ${className}`}
    >
      <div className="sim-rule-joints">
        <span className="sim-joint sim-joint-left" />
        <span className="sim-joint sim-joint-right" />
      </div>
    </div>
  );
}
