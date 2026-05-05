<?php

namespace App\Services;

class FaqsService extends BaseEbotService
{
    protected string $resourcePath = 'faqs';

    /**
     * Bulk update sort order for FAQs.
     */
    public function bulkSortOrder(array $items, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->patch('faqs/sort-order', ['items' => $items]);
    }
}
