import * as React from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import api from "../lib/api";
import Layout from "../components/Layout";
import useAuth from "../lib/useAuth";
import { useSnackbar } from "../lib/ui";
import { StoreIcon } from "../components/Icons";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";

const CATEGORIES = [
  "electronics",
  "clothing",
  "books",
  "food",
  "home",
  "toys",
  "sports",
  "beauty",
  "gaming",
  "art",
];

export default function SellPage() {
  const router = useRouter();
  const { user } = useAuth();
  const showSnackbar = useSnackbar();
  const [mounted, setMounted] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  });
  const [error, setError] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const price = parseFloat(form.price);
    const stock = parseInt(form.stock, 10);

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Price must be a number greater than zero.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number of 0 or more.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/products", {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        stock,
        category: form.category,
      });
      showSnackbar("Product listed successfully!", "success");
      router.push("/");
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to list product.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted) return null;

  if (!user) {
    return (
      <Layout>
        <Box sx={{ textAlign: "center", py: 12 }}>
          <StoreIcon size={64} style={{ opacity: 0.4, color: "#64748b" }} />
          <Typography variant="h5" color="text.secondary" gutterBottom>
            You need an account to sell
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Log in to list your first product.
          </Typography>
          <Link href="/login?next=/sell" style={{ textDecoration: "none" }}>
            <Button variant="contained">Login</Button>
          </Link>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ maxWidth: 640, mx: "auto", py: 2 }}>
        <Typography variant="h4" gutterBottom>
          List a product
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Fill in the details below to publish a new listing.
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Product name"
            name="name"
            value={form.name}
            onChange={onChange}
            required
            fullWidth
          />
          <TextField
            label="Description"
            name="description"
            value={form.description}
            onChange={onChange}
            fullWidth
            multiline
            rows={4}
          />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Price (USD)"
                name="price"
                type="number"
                inputProps={{ step: "0.01", min: "0.01" }}
                value={form.price}
                onChange={onChange}
                required
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Stock quantity"
                name="stock"
                type="number"
                inputProps={{ step: "1", min: "0" }}
                value={form.stock}
                onChange={onChange}
                required
                fullWidth
              />
            </Grid>
          </Grid>

          <TextField
            select
            label="Category"
            name="category"
            value={form.category}
            onChange={onChange}
            fullWidth
          >
            <MenuItem value="">Uncategorized</MenuItem>
            {CATEGORIES.map((c) => (
              <MenuItem key={c} value={c} sx={{ textTransform: "capitalize" }}>
                {c}
              </MenuItem>
            ))}
          </TextField>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {submitting ? "Publishing..." : "Publish product"}
          </Button>
        </Box>
      </Box>
    </Layout>
  );
}