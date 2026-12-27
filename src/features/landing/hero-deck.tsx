"use client";

import { useState } from "react";

// New neutral artwork. The reference card animation was measured as 900 ms
// cubic-bezier(.2,.9,.25,1.08); the card graphics and exact transforms are inferred.
const cards = [
  { name: "Concept", color: "#ffd21f", icon: "✳" },
  { name: "Creative", color: "#ddfb5f", icon: "✦" },
  { name: "Story", color: "#efefed", icon: "↗" },
];

export function HeroDeck() {
  const [selected, setSelected] = useState(1);
  return (
    <div className="hero-deck" aria-label="Original demo artwork">
      {cards.map((card, i) => {
        const offset = ((i - selected + 4) % 3) - 1;
        return (
          <button
            key={card.name}
            type="button"
            className="deck-card"
            data-offset={offset}
            aria-pressed={i === selected}
            aria-label={card.name}
            onClick={() => setSelected(i)}
            style={{ backgroundColor: card.color }}
          >
            <span className="deck-card-kicker">CREATIVE STUDIO</span>
            <span className="deck-card-symbol" aria-hidden="true">{card.icon}</span>
            <span className="deck-card-label">{card.name}</span>
          </button>
        );
      })}
    </div>
  );
}
