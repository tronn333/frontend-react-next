import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";

import useAuth from "../lib/useAuth";
import { useCart } from "../lib/cart";
import * as Icons from "./Icons";

function buildNav(user) {
  const items = [
    { href: "/", label: "Browse", icon: <Icons.StoreIcon size={20} /> },
    { href: "/sell", label: "Sell", icon: <Icons.PlusIcon size={20} /> },
  ];
  if (user) {
    items.push({ href: "/orders", label: "My Orders", icon: <Icons.PackageIcon size={20} /> });
  }
  return items;
}

function DesktopNav({ items, active }) {
  return (
    <Box sx={{ display: { xs: "none", md: "flex" }, ml: 2, flex: 1, gap: 0.5 }}>
      {items.map((item) => {
        const selected = active === item.href;
        return (
          <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
            <Button
              color="inherit"
              sx={{
                color: selected ? "#fff" : "rgba(255,255,255,0.82)",
                bgcolor: selected ? "rgba(255,255,255,0.18)" : "transparent",
                "&:hover": { bgcolor: "rgba(255,255,255,0.12)" },
              }}
            >
              {item.label}
            </Button>
          </Link>
        );
      })}
    </Box>
  );
}

function UserMenu({ user, logout }) {
  const router = useRouter();
  const [anchor, setAnchor] = React.useState(null);
  const open = Boolean(anchor);

  const openMenu = (e) => setAnchor(e.currentTarget);
  const closeMenu = () => setAnchor(null);

  return (
    <React.Fragment>
      <Button
        onClick={openMenu}
        color="inherit"
        sx={{ ml: 0.5, px: 1, textTransform: "none" }}
        startIcon={
          <Avatar
            sx={{
              width: 30,
              height: 30,
              bgcolor: "secondary.main",
              fontSize: 14,
            }}
          >
            {(user?.username?.[0] || "U").toUpperCase()}
          </Avatar>
        }
      >
        <Typography sx={{ display: { xs: "none", sm: "block" } }}>
          {user?.username}
        </Typography>
      </Button>
      <Menu
        anchorEl={anchor}
        open={open}
        onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem disabled>
          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            closeMenu();
            router.push("/orders");
          }}
        >
          <ListItemIcon>
            <Icons.PackageIcon size={18} />
          </ListItemIcon>
          My Orders
        </MenuItem>
        <MenuItem
          onClick={() => {
            closeMenu();
            logout();
          }}
        >
          <ListItemIcon>
            <Icons.LogOutIcon size={18} />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </React.Fragment>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const items = buildNav(user);
  const activePath =
    router.pathname === "/" || router.pathname.startsWith("/product")
      ? "/"
      : router.pathname;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppBar position="sticky" color="primary" elevation={0}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: "inline-flex", md: "none" }, mr: 1 }}
          >
            <Icons.MenuIcon size={22} />
          </IconButton>

          <Link
            href="/"
            style={{
              color: "inherit",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginRight: "8px",
            }}
          >
            <Icons.StoreIcon size={24} />
            <Typography variant="h6" fontWeight={800}>
              Marketplace
            </Typography>
          </Link>

          <DesktopNav items={items} active={activePath} />

          <Box sx={{ display: "flex", alignItems: "center", ml: "auto", gap: 0.5 }}>
            <Link href="/cart" style={{ color: "inherit", display: "inline-flex" }}>
              <IconButton color="inherit" aria-label="Cart">
                <Badge badgeContent={totalItems} color="secondary" overlap="circular">
                  <Icons.CartIcon size={22} />
                </Badge>
              </IconButton>
            </Link>

            {user ? (
              <UserMenu user={user} logout={logout} />
            ) : (
              <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center" }}>
                <Link href="/login" style={{ color: "inherit", textDecoration: "none" }}>
                  <Button color="inherit">Login</Button>
                </Link>
                <Link
                  href="/register"
                  style={{ color: "inherit", textDecoration: "none", marginLeft: 8 }}
                >
                  <Button
                    variant="outlined"
                    color="inherit"
                    sx={{
                      borderColor: "rgba(255,255,255,0.6)",
                      color: "#fff",
                      "&:hover": { borderColor: "#fff" },
                    }}
                  >
                    Register
                  </Button>
                </Link>
              </Box>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260, p: 2 }} role="presentation">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography variant="h6" fontWeight={800}>
              Menu
            </Typography>
            <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close menu">
              <Icons.CloseIcon size={20} />
            </IconButton>
          </Box>

          <List>
            {items.map((item) => (
              <ListItem key={item.href} disablePadding>
                <Link
                  href={item.href}
                  style={{ textDecoration: "none", color: "inherit", width: "100%" }}
                >
                  <ListItemButton
                    selected={activePath === item.href}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </Link>
              </ListItem>
            ))}

            {!user && (
              <React.Fragment>
                <Divider sx={{ my: 1 }} />
                {[
                  { href: "/login", label: "Login", icon: <Icons.UserIcon size={20} /> },
                  { href: "/register", label: "Register", icon: <Icons.PlusIcon size={20} /> },
                ].map((item) => (
                  <ListItem key={item.href} disablePadding>
                    <Link
                      href={item.href}
                      style={{ textDecoration: "none", color: "inherit", width: "100%" }}
                    >
                      <ListItemButton onClick={() => setDrawerOpen(false)}>
                        <ListItemIcon>{item.icon}</ListItemIcon>
                        <ListItemText primary={item.label} />
                      </ListItemButton>
                    </Link>
                  </ListItem>
                ))}
              </React.Fragment>
            )}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flex: 1, py: { xs: 3, md: 4 } }}>
        <Container maxWidth="lg">{children}</Container>
      </Box>

      <Box
        component="footer"
        sx={{
          py: 3,
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" align="center">
            Marketplace — a demo storefront built with Next.js &amp; Go.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
