<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogsController extends Controller
{
    /**
     * List audit logs with filters.
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'entity' => 'nullable|string|max:50',
            'action' => 'nullable|string|max:50',
            'userId' => 'nullable|integer',
            'dateFrom' => 'nullable|date',
            'dateTo' => 'nullable|date',
            'page' => 'nullable|integer|min:1',
            'limit' => 'nullable|integer|min:1|max:100',
        ]);

        $query = AdminAuditLog::with('user:id,name,email')
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->filled('entity')) {
            $query->where('entity', $request->input('entity'));
        }

        if ($request->filled('action')) {
            $query->where('action', $request->input('action'));
        }

        if ($request->filled('userId')) {
            $query->where('user_id', $request->input('userId'));
        }

        if ($request->filled('dateFrom')) {
            $query->whereDate('created_at', '>=', $request->input('dateFrom'));
        }

        if ($request->filled('dateTo')) {
            $query->whereDate('created_at', '<=', $request->input('dateTo'));
        }

        // Paginate
        $page = $request->input('page', 1);
        $limit = $request->input('limit', 20);

        $total = $query->count();
        $items = $query->skip(($page - 1) * $limit)
            ->take($limit)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'user' => $log->user ? [
                        'id' => $log->user->id,
                        'name' => $log->user->name,
                        'email' => $log->user->email,
                    ] : null,
                    'action' => $log->action,
                    'entity' => $log->entity,
                    'entityId' => $log->entity_id,
                    'before' => $log->before_json,
                    'after' => $log->after_json,
                    'meta' => $log->meta_json,
                    'ip' => $log->ip,
                    'userAgent' => $log->user_agent,
                    'createdAt' => $log->created_at?->toIso8601String(),
                ];
            });

        return $this->success([
            'items' => $items,
            'total' => $total,
            'page' => (int) $page,
            'limit' => (int) $limit,
        ]);
    }

    /**
     * Get a single audit log.
     */
    public function show(int $id): JsonResponse
    {
        $log = AdminAuditLog::with('user:id,name,email')->find($id);

        if (!$log) {
            return $this->error('Audit log not found', 'NOT_FOUND', 404);
        }

        return $this->success([
            'id' => $log->id,
            'user' => $log->user ? [
                'id' => $log->user->id,
                'name' => $log->user->name,
                'email' => $log->user->email,
            ] : null,
            'action' => $log->action,
            'entity' => $log->entity,
            'entityId' => $log->entity_id,
            'before' => $log->before_json,
            'after' => $log->after_json,
            'meta' => $log->meta_json,
            'ip' => $log->ip,
            'userAgent' => $log->user_agent,
            'createdAt' => $log->created_at?->toIso8601String(),
        ]);
    }

    /**
     * Get available filter options.
     */
    public function filters(): JsonResponse
    {
        $entities = AdminAuditLog::distinct('entity')
            ->pluck('entity')
            ->filter()
            ->values();

        $actions = AdminAuditLog::distinct('action')
            ->pluck('action')
            ->filter()
            ->values();

        return $this->success([
            'entities' => $entities,
            'actions' => $actions,
        ]);
    }
}
