import * as React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { categoryEmoji, categoryColor, hashString } from "../lib/format";

// The backend has no image URL field, so we render a tasteful generated tile:
// a category-colored gradient with its emoji and a subtle decorative shape.
export default function ProductImage({ name, category, height = 180, fontSize, sx }) {
  const emoji = categoryEmoji(category);
  const base = categoryColor(category);
  const hash = hashString(name);

  return (
    <Box
      sx={{
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(135deg, ${base} 0%, ${base} 100%)`,
        position: "relative",
        overflow: "hidden",
        ...sx,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          right: -28,
          top: -28,
          width: 130,
          height: 130,
          borderRadius: "50%",
          bgcolor: "rgba(255,255,255,0.16)",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          left: -34,
          bottom: -34,
          width: 110,
          height: 110,
          borderRadius: "50%",
          bgcolor: "rgba(0,0,0,0.10)",
        }}
      />
      <Typography
        sx={{
          fontSize: fontSize || Math.max(40, height * 0.38),
          lineHeight: 1,
          transform: `rotate(${(hash % 21) - 10}deg)`,
          filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.22))",
        }}
      >
        {emoji}
      </Typography>
    </Box>
  );
}