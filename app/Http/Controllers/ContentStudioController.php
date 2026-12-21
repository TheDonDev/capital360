<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContentStoreRequest;
use App\Models\ContentItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContentStudioController extends Controller
{
    /**
     * Display the Content Studio workspace.
     */
    public function index(Request $request): Response
    {
        $query = ContentItem::query()->with('creator')->latest('created_at');

        $search = $request->string('search');

        if ($search->isNotEmpty()) {
            $query->whereRaw('LOWER(title) LIKE ?', ['%'.strtolower($search->value()).'%']);
        }

        $content = $query->paginate(10)->withQueryString();

        $statistics = [
            'total' => ContentItem::count(),
            'drafts' => ContentItem::where('status', 'draft')->count(),
            'inProduction' => ContentItem::where('status', 'in_production')->count(),
            'underReview' => ContentItem::where('status', 'in_review')->count(),
            'published' => ContentItem::where('status', 'published')->count(),
        ];

        return Inertia::render('content-studio/index', [
            'content' => $content,
            'statistics' => $statistics,
            'search' => $search->value(),
        ]);
    }

    /**
     * Show the content creation form.
     */
    public function create(): Response
    {
        return Inertia::render('content-studio/create', [
            'contentTypes' => ContentItem::CONTENT_TYPES,
            'priorities' => ContentItem::PRIORITIES,
        ]);
    }

    /**
     * Store a newly created content item.
     */
    public function store(ContentStoreRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        ContentItem::create([
            'title' => $validated['title'],
            'content_type' => $validated['content_type'],
            'programme' => $validated['programme'] ?? null,
            'summary' => $validated['summary'] ?? null,
            'body' => $validated['body'] ?? null,
            'status' => 'draft',
            'priority' => $validated['priority'],
            'scheduled_at' => $validated['scheduled_at'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content item created.'),
        ]);

        return to_route('content-studio.index');
    }
}
