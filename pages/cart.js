import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import api from "../lib/api";
import Layout from "../components/Layout";
import ProductImage from "../components/ProductImage";
import { useCart } from "../lib/cart";
import useAuth from "../lib/useAuth";
import { useSnackbar } from "../lib/ui";
import { formatPrice } from "../lib/format";
import { PlusIcon, MinusIcon, TrashIcon, CartIcon } from "../components/Icons";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalItems, totalPrice } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const showSnackbar = useSnackbar();
  const [submitting, setSubmitting] = React.useState(false);

  async function handleCheckout() {
    if (!user) {
      showSnackbar("Please log in to check out", "warning");
      router.push("/login?next=/cart");
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      for (const item of items) {
        await api.post("/purchases", {
          product_id: item.product.id,
          quantity: item.quantity,
        });
      }
      clearCart();
      showSnackbar("Order placed successfully!", "success");
      router.push("/orders");
    } catch (err) {
      showSnackbar(
        err?.response?.data?.error || "Checkout failed — an item may be out of stock.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Your Cart
      </Typography>

      {items.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 12 }}>
          <Box sx={{ color: "text.secondary", mb: 2 }}>
            <CartIcon size={64} style={{ opacity: 0.4 }} />
          </Box>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Your cart is empty
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Browse the marketplace and add some products.
          </Typography>
          <Link href="/" style={{ textDecoration: "none" }}>
            <Button variant="contained">Continue shopping</Button>
          </Link>
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {items.map((item) => (
              <Card key={item.product.id} sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", gap: 2, p: 2, flexWrap: { xs: "wrap", sm: "nowrap" } }}>
                  <Link
                    href={`/product/${item.product.id}`}
                    style={{ textDecoration: "none", color: "inherit", flexShrink: 0 }}
                  >
                    <Box sx={{ width: 96, height: 96, borderRadius: 2, overflow: "hidden" }}>
                      <ProductImage
                        name={item.product.name}
                        category={item.product.category}
                        height={96}
                      />
                    </Box>
                  </Link>

                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Link
                      href={`/product/${item.product.id}`}
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <Typography variant="subtitle1" fontWeight={700}>
                        {item.product.name}
                      </Typography>
                    </Link>
                    <Typography variant="body2" color="text.secondary">
                      {formatPrice(item.product.price)} each
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        sx={{ border: "1px solid", borderColor: "divider" }}
                      >
                        <MinusIcon size={16} />
                      </IconButton>
                      <Typography sx={{ minWidth: 28, textAlign: "center", fontWeight: 700 }}>
                        {item.quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        aria-label="Increase quantity"
                        sx={{ border: "1px solid", borderColor: "divider" }}
                      >
                        <PlusIcon size={16} />
                      </IconButton>
                    </Box>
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
                    <Typography variant="h6" fontWeight={800}>
                      {formatPrice(item.product.price * item.quantity)}
                    </Typography>
                    <IconButton
                      color="error"
                      onClick={() => removeItem(item.product.id)}
                      aria-label="Remove item"
                    >
                      <TrashIcon size={18} />
                    </IconButton>
                  </Box>
                </Box>
              </Card>
            ))}

            <Button color="inherit" onClick={() => clearCart()} sx={{ mt: 1 }}>
              Clear cart
            </Button>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ position: "sticky", top: 88 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Order Summary
                </Typography>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography color="text.secondary">Items</Typography>
                  <Typography fontWeight={600}>{totalItems}</Typography>
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                  <Typography variant="h6">Total</Typography>
                  <Typography variant="h6" color="primary" fontWeight={800}>
                    {formatPrice(totalPrice)}
                  </Typography>
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleCheckout}
                  disabled={submitting || items.length === 0}
                  startIcon={
                    submitting ? <CircularProgress size={18} color="inherit" /> : null
                  }
                >
                  {submitting ? "Placing order..." : user ? "Checkout" : "Login to Checkout"}
                </Button>

                {!user && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                    You&apos;ll be asked to log in before placing your order.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Layout>
  );
}