import * as React from "react";
import Head from "next/head";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "../styles/theme";
import { CartProvider } from "../lib/cart";
import { SnackbarProvider } from "../lib/ui";

export default function MyApp({ Component, pageProps }) {
  return (
    <React.Fragment>
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <CartProvider>
            <Component {...pageProps} />
          </CartProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </React.Fragment>
  );
}
