"use client";

import { useState } from "react";
import { sampleFormats } from "./data";

// TODO: inferred from build — prev/next DOM controls were observed; exact media and order unknown.
export function FormatGallery() {
  const [index, setIndex] = useState(0);
  const item = sampleFormats[index];
  const count = sampleFormats.length;
  return (
    <div className="card">
      <div key={item.id} className="media-placeholder gallery-transition" aria-label="Media placeholder">{String(index + 1).padStart(2, "0")}</div>
      <h3 aria-live="polite">{item.title}</h3>
      <p>{item.description}</p>
      <div className="controls">
        <button id="prev" className="btn" onClick={() => setIndex((index + count - 1) % count)}>Previous</button>
        <span>{index + 1} / {count}</span>
        <button id="next" className="btn" onClick={() => setIndex((index + 1) % count)}>Next</button>
      </div>
    </div>
  );
}
