import * as React from "react";
import useSWR from "swr";
import Link from "next/link";
import api from "../lib/api";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";
import CategorySidebar from "../components/CategorySidebar";
import { SearchIcon } from "../components/Icons";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";

const fetcher = (url) => api.get(url).then((r) => r.data);

function LoadingGrid() {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: 8 }).map((_, i) => (
        <Grid item xs={12} sm={6} md={4} lg={4} key={i}>
          <Skeleton variant="rounded" height={160} />
          <Skeleton height={28} sx={{ mt: 1 }} />
          <Skeleton height={20} width="60%" />
          <Skeleton height={40} sx={{ mt: 1 }} />
        </Grid>
      ))}
    </Grid>
  );
}

export default function Home() {
  const { data, error } = useSWR("/products?page=1&page_size=100", fetcher);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");

  const products = data?.products || [];

  const categories = React.useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.keys(counts)
      .sort()
      .map((name) => ({ name, count: counts[name] }));
  }, [products]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q);
      const matchesCategory = category === "all" || p.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [products, query, category]);

  return (
    <Layout>
      <Box
        sx={{
          borderRadius: 3,
          p: { xs: 3, md: 5 },
          mb: 4,
          color: "#fff",
          background: "linear-gradient(120deg, #4f46e5 0%, #7c3aed 50%, #0ea5e9 100%)",
        }}
      >
        <Typography variant="h4" gutterBottom>
          Welcome to the Marketplace
        </Typography>
        <Typography sx={{ maxWidth: 560, opacity: 0.95, mb: 2 }}>
          Discover great products from independent sellers. Add items to your cart and
          check out in just a few clicks.
        </Typography>
        <Link href="/sell" style={{ textDecoration: "none" }}>
          <Box
            component="span"
            sx={{
              display: "inline-block",
              px: 2,
              py: 1,
              borderRadius: 2,
              bgcolor: "rgba(255,255,255,0.18)",
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            Start selling →
          </Box>
        </Link>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={3} sx={{ display: { xs: "none", md: "block" } }}>
          <CategorySidebar
            categories={categories}
            active={category}
            totalCount={products.length}
            onSelect={setCategory}
          />
        </Grid>

        <Grid item xs={12} md={9}>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
            <TextField
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon size={18} />
                  </InputAdornment>
                ),
              }}
              sx={{ flex: 1, minWidth: 220 }}
            />
            <TextField
              select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              size="small"
              sx={{ minWidth: 180, display: { xs: "block", md: "none" } }}
            >
              <MenuItem value="all">All categories</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.name} value={c.name}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {error ? (
            <Alert severity="error">
              Failed to load products. Please make sure the API is running.
            </Alert>
          ) : !data ? (
            <LoadingGrid />
          ) : products.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 10 }}>
              <Typography variant="h5" color="text.secondary" gutterBottom>
                No products yet 🛍️
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Be the first to list something for sale.
              </Typography>
              <Link href="/sell" style={{ textDecoration: "none" }}>
                <Box component="span" sx={{ color: "primary.main", fontWeight: 600 }}>
                  List a product →
                </Box>
              </Link>
            </Box>
          ) : filtered.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 10 }}>
              <Typography variant="h5" color="text.secondary" gutterBottom>
                No products match your search
              </Typography>
              <Typography color="text.secondary">
                Try a different keyword or category.
              </Typography>
            </Box>
          ) : (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </Typography>
              <Grid container spacing={3}>
                {filtered.map((p) => (
                  <Grid item xs={12} sm={6} md={4} lg={4} key={p.id}>
                    <ProductCard product={p} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Grid>
      </Grid>
    </Layout>
  );
}
