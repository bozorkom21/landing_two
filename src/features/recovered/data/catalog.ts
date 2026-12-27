// Public media filenames and card counts observed in Chromium. Labels and
// colors are newly authored where original content is not authorized.
export const heroCards = [
  { name: "Iced coffee", file: "iced-coffee.webp", color: "#ffd21f" },
  { name: "Lip gloss", file: "lip-gloss.webp", color: "#ff9edb" },
  { name: "City bag", file: "city-bag.webp", color: "#ddfb5f" },
  { name: "Fashion", file: "onesie.webp", color: "#efefed" },
  { name: "Friends", file: "friends.webp", color: "#ff7a3d" },
  { name: "Hair care", file: "hair-dye.webp", color: "#bdb6fa" },
  { name: "Beach bag", file: "beach-bag.webp", color: "#f4c3a4" },
];
export const formatCards = [
  heroCards[4], heroCards[3], {name:"Jewelry",file:"necklace.webp",color:"#e5b9a5"},
  heroCards[5],heroCards[6],{name:"Green juice",file:"p-green-juice.webp",color:"#ddfb5f"},heroCards[0],
];
export const thumbnails = ["t-blonde.webp","t-iced-coffee.webp","t-pink-bob.webp","t-car-girl.webp","t-necklace.webp","t-redhead.webp","t-airport.webp","t-hair-dye.webp","t-jersey.webp","t-friends.webp","t-bandana.webp","t-lip-gloss.webp","t-spritz.webp","t-city-bag.webp","t-green-juice.webp","t-onesie.webp","t-red-seats.webp","t-beach-bag.webp"];
export const sections = [
  ["formats","Formats"],["clips","Clips"],["inside","Inside"],["earn","Applications"],["unlock","Access"],["faq","FAQ"],
] as const;
