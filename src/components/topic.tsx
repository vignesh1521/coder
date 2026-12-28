import type { CSSProperties } from "react";

// Each topic is shown by the piece of Python it teaches.
const styles: Record<string, { glyph: string; color: string }> = {
  Basics: { glyph: "a=1", color: "#2458d3" },
  Numbers: { glyph: "1+2", color: "#c2410c" },
  Conditions: { glyph: "if", color: "#7534c9" },
  Strings: { glyph: '"a"', color: "#0a7a50" },
  Loops: { glyph: "for", color: "#bf2358" },
  Lists: { glyph: "[ ]", color: "#0b7285" },
  Dictionaries: { glyph: "{ }", color: "#8a5a00" },
};
const fallback = { glyph: "py", color: "#2458d3" };

/** Sets --topic, which child styles use for colour. */
export const topicColor = (topic: string) =>
  ({ "--topic": (styles[topic] ?? fallback).color }) as CSSProperties;

export function TopicTile({ topic }: { topic: string }) {
  return (
    <span className="tile" style={topicColor(topic)} aria-hidden="true">
      {(styles[topic] ?? fallback).glyph}
    </span>
  );
}

export function CodeWindow({ code }: { code: string }) {
  return (
    <div className="window" aria-hidden="true">
      <p>practice.py</p>
      <pre><code>{code}</code></pre>
    </div>
  );
}
