import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
app.use(cors());

const PORT = Number(process.env.PORT || 8080);
const PRODUCT_URL = process.env.PRODUCT_URL || "http://localhost:3000";
const CART_URL = process.env.CART_URL || "http://localhost:3001";
const REVIEW_URL = process.env.REVIEW_URL || "http://localhost:3002";
const ORDER_URL = process.env.ORDER_URL || "http://localhost:3003";

async function fetchJson(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error(payload?.message || `Upstream returned ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return payload;
  } finally {
    clearTimeout(timeout);
  }
}

app.get("/catalog", async (_req, res) => {
  let productsPayload;

  try {
    productsPayload = await fetchJson(`${PRODUCT_URL}/products`);
  } catch (error) {
    const status = error.status ? 502 : 503;
    return res.status(status).json({
      message: "Product service tidak dapat dihubungi, coba lagi nanti",
    });
  }

  const products = productsPayload?.data;
  if (!Array.isArray(products)) {
    return res.status(502).json({
      message: "Respons Product service tidak valid",
    });
  }

  const catalog = await Promise.all(
    products.map(async (product) => {
      try {
        const reviewPayload = await fetchJson(
          `${REVIEW_URL}/reviews/product/${product.id}`,
        );
        return { ...product, rating: reviewPayload?.data?.summary ?? null };
      } catch {
        return { ...product, rating: null };
      }
    }),
  );

  return res.json({
    message: "Berhasil mengambil katalog",
    data: catalog,
  });
});

const routes = {
  "/products": PRODUCT_URL,
  "/carts": CART_URL,
  "/reviews": REVIEW_URL,
  "/orders": ORDER_URL,
};

for (const [path, target] of Object.entries(routes)) {
  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathFilter: (pathname) =>
        pathname === path || pathname.startsWith(`${path}/`),
    }),
  );
}

const server = app.listen(PORT, () => {
  console.log(`Gateway server is running on port ${PORT}`);
});

server.on("error", (error) => {
  console.error("Error starting the gateway server:", error.message);
  process.exitCode = 1;
});
