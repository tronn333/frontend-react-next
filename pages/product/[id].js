import * as React from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import api from "../../lib/api";
import Layout from "../../components/Layout";
import ProductImage from "../../components/ProductImage";
import ProductCard from "../../components/ProductCard";
import { useCart } from "../../lib/cart";
import { useSnackbar } from "../../lib/ui";
import { formatPrice } from "../../lib/format";
import {
  PlusIcon,
  MinusIcon,
  ArrowLeftIcon,
  CartIcon,
  CheckCircleIcon,
  PackageIcon,
  LockIcon,
} from "../../components/Icons";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";

const fetcher = (url) => api.get(url).then((r) => r.data);

function Detail({ label, value }) {
  return (
    <Grid item xs={6}>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {value}
      </Typography>
    </Grid>
  );
}

function TrustBadge({ icon, label }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, color: "text.secondary" }}>
      {icon}
      <Typography variant="body2">{label}</Typography>
    </Box>
  );
}

export default function ProductPage() {
  const router = useRouter();
  const { id } = router.query;

  const { data: product, error } = useSWR(
    () => (id ? `/products/${id}` : null),
    fetcher,
  );
  const { data: relatedData } = useSWR("/products?page=1&page_size=100", fetcher);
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

  const listedDate = product.created_at
    ? new Date(product.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

  const all = relatedData?.products || [];
  const others = all.filter((p) => p.id !== product.id);
  const same = others.filter((p) => p.category && p.category === product.category);
  const rest = others.filter((p) => !(p.category && p.category === product.category));
  const related = [...same, ...rest].slice(0, 4);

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
            height={420}
            fontSize={150}
            sx={{ borderRadius: 3 }}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            {product.category && (
              <Chip label={product.category} size="small" variant="outlined" />
            )}
            {out ? (
              <Chip label="Out of stock" size="small" color="error" variant="outlined" />
            ) : (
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

          {/* Buy box */}
          <Box
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 3,
              p: 2.5,
              bgcolor: "background.paper",
              boxShadow: "0 1px 2px rgba(15, 23, 42, 0.06)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                pb: 2,
                mb: 2,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Avatar sx={{ width: 40, height: 40, bgcolor: "primary.main", fontWeight: 700 }}>
                S
              </Avatar>
              <Box>
                <Typography variant="subtitle2">Sold by Seller #{product.seller_id}</Typography>
                <Typography variant="body2" color="success.main" fontWeight={600}>
                  Verified seller
                </Typography>
              </Box>
            </Box>

            {out ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                This item is currently out of stock.
              </Alert>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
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

            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<CartIcon size={18} />}
                disabled={out}
                onClick={handleAdd}
                sx={{ flex: 1 }}
              >
                Add to Cart
              </Button>
              <Button
                variant="outlined"
                size="large"
                disabled={out}
                onClick={handleBuyNow}
                sx={{ flex: 1 }}
              >
                Buy Now
              </Button>
            </Box>
          </Box>

          {/* Product details */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Product details
            </Typography>
            <Grid container spacing={1}>
              <Detail label="Category" value={product.category || "—"} />
              <Detail label="Condition" value="New" />
              <Detail label="Availability" value={out ? "Out of stock" : `${max} in stock`} />
              <Detail label="Listed" value={listedDate} />
            </Grid>
          </Box>

          {/* Trust badges */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 3 }}>
            <TrustBadge icon={<PackageIcon size={18} />} label="Free shipping" />
            <TrustBadge icon={<CheckCircleIcon size={18} />} label="30-day returns" />
            <TrustBadge icon={<LockIcon size={18} />} label="Secure checkout" />
          </Box>
        </Grid>
      </Grid>

      {/* Related products */}
      {related.length > 0 && (
        <Box sx={{ mt: 8 }}>
          <Typography variant="h5" fontWeight={800} gutterBottom>
            You may also like
          </Typography>
          <Grid container spacing={3}>
            {related.map((p) => (
              <Grid item xs={12} sm={6} md={3} key={p.id}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Layout>
  );
}
