"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { samplePrompt } from "./data";

export function PromptPreview() {
  const [status, setStatus] = useState("");
  return (
    <div className="card">
      <p>{samplePrompt}</p>
      <button className="btn" onClick={async () => setStatus(await copyText(samplePrompt) ? "Copied" : "Clipboard unavailable; select the text manually.")}>Copy sample</button>
      <p role="status">{status}</p>
      <small>New sample text, not extracted course material.</small>
    </div>
  );
}
