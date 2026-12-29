<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    /**
     * Journal d'activité — un non-superadmin ne voit que les actions
     * des utilisateurs de sa propre agence.
     */
    public function index(Request $request)
    {
        $actor = $request->user();

        $logs = ActivityLog::query()
            ->with('causer')
            ->when(! $actor->isSuperAdmin(), fn ($q) => $q->whereHas(
                'causer',
                fn ($cq) => $cq->where('agence_id', $actor->agence_id),
            ))
            ->latest()
            ->paginate($request->integer('per_page', 30));

        $logs->setCollection($logs->getCollection()->map->toPublicArray());

        return response()->json($logs);
    }
}
