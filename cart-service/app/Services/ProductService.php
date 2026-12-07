<?php

namespace App\Services;

use App\Exceptions\ProductServiceUnavailableException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class ProductService
{
    public function getProduct(int $productId): ?array
    {
        try {
            $response = Http::baseUrl(config('services.product.base_url'))
                ->connectTimeout(2)
                ->timeout(5)
                ->get("/products/{$productId}");

            if ($response->status() === 404) {
                return null;
            }

            if (! $response->successful()) {
                Log::warning('Product Service gagal memeriksa stok', [
                    'product_id' => $productId,
                    'status' => $response->status(),
                ]);
                throw new ProductServiceUnavailableException($productId);
            }

            $product = $response->json('data');
            $stock = is_array($product)
                ? filter_var($product['stock'] ?? null, FILTER_VALIDATE_INT)
                : false;
            if (
                ! is_array($product) ||
                $stock === false ||
                $stock < 0
            ) {
                Log::error('Product Service mengirim stok produk yang tidak valid', [
                    'product_id' => $productId,
                ]);
                throw new ProductServiceUnavailableException($productId);
            }

            $product['stock'] = $stock;
            return $product;
        } catch (ProductServiceUnavailableException $e) {
            throw $e;
        } catch (Throwable $e) {
            Log::error('Gagal mengambil data produk', [
                'product_id' => $productId,
                'error' => $e->getMessage(),
            ]);
            throw new ProductServiceUnavailableException($productId, $e);
        }
    }
}