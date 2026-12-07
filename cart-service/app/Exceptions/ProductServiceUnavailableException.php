<?php

namespace App\Exceptions;

use Exception;
use Throwable;

class ProductServiceUnavailableException extends Exception
{
    public function __construct(int $productId, ?Throwable $previous = null)
    {
        parent::__construct(
            "Tidak dapat memeriksa stok produk {$productId}. Coba lagi sebentar.",
            0,
            $previous
        );
    }
}
