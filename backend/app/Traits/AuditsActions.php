<?php

namespace App\Traits;

use App\Models\AdminAuditLog;
use Illuminate\Http\Request;

trait AuditsActions
{
    /**
     * Log an audit entry.
     */
    protected function audit(
        Request $request,
        string $action,
        string $entity,
        ?int $entityId = null,
        ?array $before = null,
        ?array $after = null,
        ?array $meta = null
    ): AdminAuditLog {
        return AdminAuditLog::log(
            $request->user()?->id,
            $action,
            $entity,
            $entityId,
            $before,
            $after,
            $meta,
            $request->ip(),
            $request->userAgent()
        );
    }

    /**
     * Build meta information for audit log.
     */
    protected function buildAuditMeta(Request $request, ?string $ebotPath = null, ?int $statusCode = null): array
    {
        $meta = [
            'request_id' => $request->header('X-Request-Id'),
            'hotel_context' => $request->query('hotelId') ?? $request->header('X-Hotel-Id'),
        ];

        if ($ebotPath) {
            $meta['ebot_path'] = $ebotPath;
        }

        if ($statusCode !== null) {
            $meta['status_code'] = $statusCode;
        }

        return array_filter($meta);
    }
}
