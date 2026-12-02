import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Link from "next/link";
import ProductImage from "./ProductImage";
import { CartIcon } from "./Icons";
import { useCart } from "../lib/cart";
import { useSnackbar } from "../lib/ui";
import { formatPrice } from "../lib/format";

function stockInfo(product) {
  if (!product?.stock || product.stock <= 0) {
    return { text: "Out of stock", color: "error.main" };
  }
  if (product.stock <= 5) {
    return { text: `Only ${product.stock} left`, color: "warning.main" };
  }
  return { text: "In stock", color: "success.main" };
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const showSnackbar = useSnackbar();
  const stock = stockInfo(product);
  const out = !product.stock || product.stock <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (out) return;
    addItem(product, 1);
    showSnackbar(`${product.name} added to cart`, "success");
  };

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.15s ease, box-shadow 0.15s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 32px rgba(15, 23, 42, 0.14)",
        },
      }}
    >
      <Link
        href={`/product/${product.id}`}
        style={{ textDecoration: "none", color: "inherit", display: "block" }}
      >
        <Box sx={{ cursor: "pointer" }}>
          <ProductImage name={product.name} category={product.category} height={160} />
        </Box>
      </Link>

      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Link
          href={`/product/${product.id}`}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <Typography
            variant="subtitle1"
            fontWeight={700}
            noWrap
            sx={{ "&:hover": { color: "primary.main" } }}
          >
            {product.name}
          </Typography>
        </Link>

        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", mt: 0.5, minHeight: 26 }}>
          {product.category && (
            <Chip label={product.category} size="small" variant="outlined" />
          )}
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 1,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.description || "No description provided."}
        </Typography>

        <Box sx={{ mt: "auto", pt: 1 }}>
          <Typography variant="h6" color="primary" fontWeight={800}>
            {formatPrice(product.price)}
          </Typography>
          <Typography variant="body2" color={stock.color} fontWeight={600}>
            {stock.text}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<CartIcon size={18} />}
          disabled={out}
          onClick={handleAdd}
        >
          Add to Cart
        </Button>
      </CardActions>
    </Card>
  );
}