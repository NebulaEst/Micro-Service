<?php

namespace App\Services;

use App\Exceptions\CartItemNotFoundException;
use App\Exceptions\ProductNotFoundException;
use App\Exceptions\StockExceededException;
use App\Models\CartItem;

class CartService
{
    public function __construct(private ProductService $productService)
    {
    }

    public function getCart(int $userId): array
    {
        $items = CartItem::forUser($userId)->get();

        return [
            'user_id' => $userId,
            'items' => $items,
            'total_quantity' => $items->sum('quantity'),
        ];
    }

    public function addItem(
        int $userId,
        int $productId,
        int $quantity
    ): CartItem {
        $product = $this->productService->getProduct($productId);
        if (! $product) {
            throw new ProductNotFoundException($productId);
        }

        $item = CartItem::firstOrNew([
            'user_id' => $userId,
            'product_id' => $productId,
        ]);

        $requestedQuantity = ($item->exists ? $item->quantity : 0) + $quantity;
        $this->ensureStockAvailable($productId, $requestedQuantity, (int) $product['stock']);
        $item->quantity = $requestedQuantity;

        $item->save();

        return $item;
    }

    public function updateQuantity(int $id, int $quantity): CartItem
    {
        $item = CartItem::find($id);

        if (! $item) {
            throw new CartItemNotFoundException($id);
        }

        $product = $this->productService->getProduct($item->product_id);
        if (! $product) {
            throw new ProductNotFoundException($item->product_id);
        }

        $this->ensureStockAvailable(
            $item->product_id,
            $quantity,
            (int) $product['stock']
        );

        $item->update([
            'quantity' => $quantity,
        ]);

        return $item;
    }

    public function removeItem(int $id): void
    {
        if (CartItem::destroy($id) === 0) {
            throw new CartItemNotFoundException($id);
        }
    }

    public function clearCart(int $userId): int
    {
        return CartItem::where('user_id', $userId)->delete();
    }

    private function ensureStockAvailable(
        int $productId,
        int $requestedQuantity,
        int $availableStock
    ): void {
        if ($requestedQuantity > $availableStock) {
            throw new StockExceededException(
                $productId,
                $requestedQuantity,
                $availableStock
            );
        }
    }
}
