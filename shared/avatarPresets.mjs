// Legacy animal IDs are stored on accounts; preserve them for the character artwork.
// Image filenames can change independently of saved account IDs.
export const AVATAR_PRESETS = Object.freeze([
  { id: "fox", label: "Jesus", image: "jesus.webp" },
  { id: "cat", label: "Mary", image: "mary.webp" },
  { id: "bear", label: "Joseph", image: "joseph.webp" },
  { id: "panda", label: "Peter", image: "peter.webp" },
  { id: "rabbit", label: "John", image: "john.webp" },
  { id: "owl", label: "Paul", image: "paul.webp" },
  { id: "koala", label: "Mary Magdalene", image: "mary-magdalene.webp" },
  { id: "lion", label: "John the Baptist", image: "john-the-baptist.webp" },
  { id: "penguin", label: "Luke", image: "luke.webp" },
  { id: "frog", label: "Mark", image: "mark.webp" },
  { id: "dog", label: "Matthew", image: "matthew.webp" },
  { id: "tiger", label: "Thomas", image: "thomas.webp" },
].map(Object.freeze));

export const AVATAR_IDS = Object.freeze(AVATAR_PRESETS.map(({ id }) => id));

export const isValidAvatarId = (value) =>
  typeof value === "string" && (value === "" || AVATAR_IDS.includes(value));

export const getAvatarPreset = (id) => AVATAR_PRESETS.find((preset) => preset.id === id);
