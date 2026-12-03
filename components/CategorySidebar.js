import * as React from "react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";

import { TagIcon } from "./Icons";

// Sticky left-hand category filter shown on desktop (md+). On mobile the
// equivalent category dropdown is rendered inline instead.
export default function CategorySidebar({ categories, active, totalCount, onSelect }) {
  return (
    <Box
      component="aside"
      sx={{
        position: "sticky",
        top: 88,
        borderRadius: 3,
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          py: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <TagIcon size={18} />
        <Typography variant="subtitle1" fontWeight={700}>
          Categories
        </Typography>
      </Box>

      <List disablePadding sx={{ py: 1 }}>
        <ListItemButton
          selected={active === "all"}
          onClick={() => onSelect("all")}
          sx={{ borderRadius: 2, mx: 1 }}
        >
          <ListItemText primary="All products" />
          <Typography variant="body2" color="text.secondary">
            {totalCount}
          </Typography>
        </ListItemButton>

        {categories.map((c) => (
          <ListItemButton
            key={c.name}
            selected={active === c.name}
            onClick={() => onSelect(c.name)}
            sx={{ borderRadius: 2, mx: 1 }}
          >
            <ListItemText primary={c.name} primaryTypographyProps={{ noWrap: true }} />
            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
              {c.count}
            </Typography>
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}
