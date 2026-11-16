<?php

namespace Tests\Feature;

use App\Services\OrderService;
use Tests\TestCase;

class OrderCheckoutTest extends TestCase
{
    public function test_checkout_creates_an_order_for_the_user_cart(): void
    {
        $order = [
            'id' => 17,
            'user_id' => 42,
            'status' => 'PENDING',
            'total_amount' => '1998.00',
            'items' => [
                [
                    'product_id' => 3,
                    'product_name' => 'Epz01',
                    'unit_price' => '999.00',
                    'quantity' => 2,
                    'subtotal' => '1998.00',
                ],
            ],
        ];

        $this->mock(OrderService::class)
            ->shouldReceive('checkout')
            ->once()
            ->with(42)
            ->andReturn($order);

        $this->postJson('/orders', ['user_id' => 42])
            ->assertCreated()
            ->assertJsonPath('message', 'Pesanan berhasil dibuat')
            ->assertJsonPath('data.id', 17)
            ->assertJsonPath('data.status', 'PENDING')
            ->assertJsonPath('data.total_amount', '1998.00');
    }

    public function test_order_endpoint_allows_browser_cors_preflight(): void
    {
        $this->options('/orders', [
            'Origin' => 'http://localhost:5173',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'content-type',
        ])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', '*');
    }
}
