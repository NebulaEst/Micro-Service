import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
app.use(cors());

const routes = {
  "/products": "http://localhost:3001",
  "/orders": "http://localhost:3002",
  "/users": "http://localhost:3003",
};

for (const [path, target] of Object.entries(routes)) {
  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathFilter: path,
    }),
  );
}

app.listen(3000, (error) => {
  if (error) {
    console.error("Error starting the gateway server:", error.message);
  }
  console.log("Gateway server is running on port 3000");
});
