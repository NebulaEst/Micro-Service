<?php

namespace App\Exceptions;

use Exception;

class StockExceededException extends Exception
{
    public function __construct(
        public readonly int $productId,
        public readonly int $requestedQuantity,
        public readonly int $availableStock
    ) {
        parent::__construct(
            "Stok tidak mencukupi. Diminta {$requestedQuantity}, stok tersedia {$availableStock}."
        );
    }
}
