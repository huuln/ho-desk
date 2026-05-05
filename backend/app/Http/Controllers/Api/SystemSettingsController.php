<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\IntegrationConnection;
use App\Models\SystemSetting;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SystemSettingsController extends Controller
{
    use AuditsActions;

    /**
     * Get all system settings.
     */
    public function index(): JsonResponse
    {
        $settings = SystemSetting::all()
            ->mapWithKeys(function ($setting) {
                return [$setting->key => $setting->value_json];
            });

        return $this->success($settings);
    }

    /**
     * Update a system setting.
     */
    public function update(Request $request, string $key): JsonResponse
    {
        $request->validate([
            'value' => 'required',
        ]);

        // Get before state
        $before = SystemSetting::getValue($key);

        // Update setting
        $setting = SystemSetting::setValue($key, $request->input('value'));

        // Audit log
        $this->audit(
            $request,
            'update',
            'system_settings',
            null,
            ['key' => $key, 'value' => $before],
            ['key' => $key, 'value' => $request->input('value')],
            $this->buildAuditMeta($request)
        );

        return $this->success([
            'key' => $setting->key,
            'value' => $setting->value_json,
        ]);
    }

    /**
     * List integration connections.
     */
    public function connections(): JsonResponse
    {
        $connections = IntegrationConnection::all()
            ->map(function ($connection) {
                return [
                    'id' => $connection->id,
                    'name' => $connection->name,
                    'type' => $connection->type,
                    'baseUrl' => $connection->base_url,
                    'status' => $connection->status,
                    'createdAt' => $connection->created_at?->toIso8601String(),
                    'updatedAt' => $connection->updated_at?->toIso8601String(),
                ];
            });

        return $this->success($connections);
    }

    /**
     * Create integration connection.
     */
    public function createConnection(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:ebot,pms,ota,webhook',
            'baseUrl' => 'nullable|url',
            'credentials' => 'nullable|array',
            'status' => 'nullable|in:active,inactive,error',
        ]);

        $connection = IntegrationConnection::create([
            'name' => $request->input('name'),
            'type' => $request->input('type'),
            'base_url' => $request->input('baseUrl'),
            'credentials_json' => $request->input('credentials'),
            'status' => $request->input('status', 'active'),
        ]);

        // Audit log
        $this->audit(
            $request,
            'create',
            'integration_connections',
            $connection->id,
            null,
            [
                'name' => $connection->name,
                'type' => $connection->type,
                'status' => $connection->status,
            ],
            $this->buildAuditMeta($request)
        );

        return $this->success([
            'id' => $connection->id,
            'name' => $connection->name,
            'type' => $connection->type,
            'baseUrl' => $connection->base_url,
            'status' => $connection->status,
            'createdAt' => $connection->created_at?->toIso8601String(),
        ], 201);
    }

    /**
     * Update integration connection.
     */
    public function updateConnection(Request $request, int $id): JsonResponse
    {
        $connection = IntegrationConnection::find($id);

        if (!$connection) {
            return $this->error('Connection not found', 'NOT_FOUND', 404);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'type' => 'sometimes|required|in:ebot,pms,ota,webhook',
            'baseUrl' => 'nullable|url',
            'credentials' => 'nullable|array',
            'status' => 'nullable|in:active,inactive,error',
        ]);

        // Get before state
        $before = [
            'name' => $connection->name,
            'type' => $connection->type,
            'status' => $connection->status,
        ];

        $connection->update([
            'name' => $request->input('name', $connection->name),
            'type' => $request->input('type', $connection->type),
            'base_url' => $request->input('baseUrl', $connection->base_url),
            'credentials_json' => $request->has('credentials')
                ? $request->input('credentials')
                : $connection->credentials_json,
            'status' => $request->input('status', $connection->status),
        ]);

        // Audit log
        $this->audit(
            $request,
            'update',
            'integration_connections',
            $connection->id,
            $before,
            [
                'name' => $connection->name,
                'type' => $connection->type,
                'status' => $connection->status,
            ],
            $this->buildAuditMeta($request)
        );

        return $this->success([
            'id' => $connection->id,
            'name' => $connection->name,
            'type' => $connection->type,
            'baseUrl' => $connection->base_url,
            'status' => $connection->status,
            'updatedAt' => $connection->updated_at?->toIso8601String(),
        ]);
    }

    /**
     * Delete integration connection.
     */
    public function deleteConnection(Request $request, int $id): JsonResponse
    {
        $connection = IntegrationConnection::find($id);

        if (!$connection) {
            return $this->error('Connection not found', 'NOT_FOUND', 404);
        }

        // Get before state
        $before = [
            'id' => $connection->id,
            'name' => $connection->name,
            'type' => $connection->type,
        ];

        $connection->delete();

        // Audit log
        $this->audit(
            $request,
            'delete',
            'integration_connections',
            $id,
            $before,
            null,
            $this->buildAuditMeta($request)
        );

        return $this->success(null, 204);
    }
}
