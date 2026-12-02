// Formatting helpers and product-visual metadata.

export function formatPrice(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return "$0.00";
  return (
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const categoryMeta = {
  electronics: { emoji: "📱", color: "#4f46e5" },
  clothing: { emoji: "👕", color: "#db2777" },
  books: { emoji: "📚", color: "#0284c7" },
  food: { emoji: "🍎", color: "#16a34a" },
  home: { emoji: "🛋️", color: "#d97706" },
  toys: { emoji: "🧸", color: "#7c3aed" },
  sports: { emoji: "⚽", color: "#0891b2" },
  beauty: { emoji: "💄", color: "#e11d48" },
  gaming: { emoji: "🎮", color: "#7c3aed" },
  art: { emoji: "🎨", color: "#ea580c" },
  default: { emoji: "🛍️", color: "#64748b" },
};

export function categoryEmoji(category) {
  const key = (category || "default").toLowerCase().trim();
  return categoryMeta[key]?.emoji || categoryMeta.default.emoji;
}

export function categoryColor(category) {
  const key = (category || "default").toLowerCase().trim();
  return categoryMeta[key]?.color || categoryMeta.default.color;
}

// Small stable string hash used to add subtle variety to generated visuals.
export function hashString(str) {
  let hash = 0;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}