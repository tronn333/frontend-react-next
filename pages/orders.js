import * as React from "react";
import Link from "next/link";
import useSWR from "swr";
import api from "../lib/api";
import Layout from "../components/Layout";
import ProductImage from "../components/ProductImage";
import useAuth from "../lib/useAuth";
import { useSnackbar } from "../lib/ui";
import { formatPrice, formatDate } from "../lib/format";
import { PackageIcon, TrashIcon } from "../components/Icons";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";

const fetcher = (url) => api.get(url).then((r) => r.data);

function statusColor(status) {
  switch (status) {
    case "completed":
      return "success";
    case "cancelled":
      return "default";
    case "pending":
      return "warning";
    default:
      return "default";
  }
}

function PurchaseCard({ purchase, onCancel }) {
  const product = purchase.product || {};
  const canCancel = purchase.status === "pending" || purchase.status === "completed";

  return (
    <Card sx={{ mb: 2 }}>
      <Box sx={{ display: "flex", gap: 2, p: 2, flexWrap: { xs: "wrap", sm: "nowrap" } }}>
        <Box sx={{ width: 80, height: 80, borderRadius: 2, overflow: "hidden", flexShrink: 0 }}>
          <ProductImage name={product.name} category={product.category} height={80} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="subtitle1" fontWeight={700}>
            {product.name || `Product #${purchase.product_id}`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Ordered {formatDate(purchase.created_at)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quantity: {purchase.quantity}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: { xs: "flex-start", sm: "flex-end" },
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Chip
            label={purchase.status}
            size="small"
            color={statusColor(purchase.status)}
            variant="outlined"
            sx={{ textTransform: "capitalize" }}
          />
          <Typography variant="h6" fontWeight={800}>
            {formatPrice(purchase.total_price)}
          </Typography>
          {canCancel && (
            <Button
              size="small"
              color="error"
              startIcon={<TrashIcon size={16} />}
              onClick={() => onCancel(purchase)}
            >
              Cancel
            </Button>
          )}
        </Box>
      </Box>
    </Card>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const showSnackbar = useSnackbar();
  const { data, error, mutate } = useSWR(
    user ? "/purchases?page=1&page_size=100" : null,
    fetcher,
  );

  const handleCancel = async (purchase) => {
    if (!window.confirm("Cancel this order? The stock will be restored.")) return;
    try {
      await api.patch(`/purchases/${purchase.id}/cancel`);
      showSnackbar("Order cancelled", "success");
      mutate();
    } catch (err) {
      showSnackbar(
        err?.response?.data?.error || "Could not cancel this order.",
        "error",
      );
    }
  };

  if (!user) {
    return (
      <Layout>
        <Box sx={{ textAlign: "center", py: 12 }}>
          <PackageIcon size={64} style={{ opacity: 0.4, color: "#64748b" }} />
          <Typography variant="h5" color="text.secondary" gutterBottom>
            You&apos;re not logged in
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Log in to view your order history.
          </Typography>
          <Link href="/login?next=/orders" style={{ textDecoration: "none" }}>
            <Button variant="contained">Login</Button>
          </Link>
        </Box>
      </Layout>
    );
  }

  const purchases = data?.purchases || [];

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        My Orders
      </Typography>

      {error ? (
        <Alert severity="error">Failed to load your orders.</Alert>
      ) : !data ? (
        <Stack spacing={2}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={96} />
          ))}
        </Stack>
      ) : purchases.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 12 }}>
          <PackageIcon size={64} style={{ opacity: 0.4, color: "#64748b" }} />
          <Typography variant="h5" color="text.secondary" gutterBottom>
            No orders yet
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            When you check out, your orders will appear here.
          </Typography>
          <Link href="/" style={{ textDecoration: "none" }}>
            <Button variant="contained">Start shopping</Button>
          </Link>
        </Box>
      ) : (
        <Box>
          {purchases.map((purchase) => (
            <PurchaseCard
              key={purchase.id}
              purchase={purchase}
              onCancel={handleCancel}
            />
          ))}
        </Box>
      )}
    </Layout>
  );
}