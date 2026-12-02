import * as React from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import api from "../../lib/api";
import Layout from "../../components/Layout";
import ProductImage from "../../components/ProductImage";
import { useCart } from "../../lib/cart";
import { useSnackbar } from "../../lib/ui";
import { formatPrice } from "../../lib/format";
import {
  PlusIcon,
  MinusIcon,
  ArrowLeftIcon,
  CartIcon,
  CheckCircleIcon,
} from "../../components/Icons";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";

const fetcher = (url) => api.get(url).then((r) => r.data);

export default function ProductPage() {
  const router = useRouter();
  const { id } = router.query;

  const { data: product, error } = useSWR(
    () => (id ? `/products/${id}` : null),
    fetcher,
  );
  const { addItem } = useCart();
  const showSnackbar = useSnackbar();
  const [qty, setQty] = React.useState(1);

  React.useEffect(() => {
    setQty(1);
  }, [id]);

  if (error)
    return (
      <Layout>
        <Alert severity="error">Failed to load product. It may not exist.</Alert>
        <Box sx={{ mt: 2 }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <Button startIcon={<ArrowLeftIcon size={18} />}>Back to shop</Button>
          </Link>
        </Box>
      </Layout>
    );

  if (!product)
    return (
      <Layout>
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 3 }} />
      </Layout>
    );

  const max = product.stock ?? 0;
  const out = max <= 0;

  const dec = () => setQty((q) => Math.max(1, q - 1));
  const inc = () => setQty((q) => Math.min(max, q + 1));

  const handleAdd = () => {
    if (out) return;
    addItem(product, qty);
    showSnackbar(`${product.name} added to cart`, "success");
  };

  const handleBuyNow = () => {
    if (out) return;
    addItem(product, qty);
    router.push("/cart");
  };

  return (
    <Layout>
      <Link href="/" style={{ textDecoration: "none" }}>
        <Button
          startIcon={<ArrowLeftIcon size={18} />}
          sx={{ mb: 2, pl: 0 }}
          color="inherit"
        >
          Back to shop
        </Button>
      </Link>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <ProductImage
            name={product.name}
            category={product.category}
            height={360}
            fontSize={130}
            sx={{ borderRadius: 3 }}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            {product.category && (
              <Chip label={product.category} size="small" variant="outlined" />
            )}
            {!out && (
              <Chip
                icon={<CheckCircleIcon size={16} />}
                label="In stock"
                size="small"
                color="success"
                variant="outlined"
              />
            )}
          </Box>

          <Typography variant="h4" gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="h3" color="primary" fontWeight={800} gutterBottom>
            {formatPrice(product.price)}
          </Typography>

          <Typography variant="body1" color="text.secondary" paragraph>
            {product.description || "No description provided."}
          </Typography>

          {out ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              This item is currently out of stock.
            </Alert>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <IconButton
                onClick={dec}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
              >
                <MinusIcon size={18} />
              </IconButton>
              <Typography sx={{ minWidth: 36, textAlign: "center", fontWeight: 700 }}>
                {qty}
              </Typography>
              <IconButton
                onClick={inc}
                disabled={qty >= max}
                aria-label="Increase quantity"
                sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
              >
                <PlusIcon size={18} />
              </IconButton>
              <Typography variant="body2" color="text.secondary">
                {max} available
              </Typography>
            </Box>
          )}

          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mt: 2 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<CartIcon size={18} />}
              disabled={out}
              onClick={handleAdd}
              sx={{ flex: { xs: 1, sm: 0 } }}
            >
              Add to Cart
            </Button>
            <Button
              variant="outlined"
              size="large"
              disabled={out}
              onClick={handleBuyNow}
              sx={{ flex: { xs: 1, sm: 0 } }}
            >
              Buy Now
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Layout>
  );
}
