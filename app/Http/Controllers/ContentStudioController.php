<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContentStoreRequest;
use App\Http\Requests\ContentUpdateRequest;
use App\Http\Requests\ContentWorkflowRequest;
use App\Models\ContentItem;
use App\Models\ContentStatusHistory;
use Carbon\Carbon;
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
        $contentType = $request->string('content_type');
        $status = $request->string('status');
        $priority = $request->string('priority');
        $programme = $request->string('programme');
        $dateFrom = $request->string('date_from');
        $dateTo = $request->string('date_to');

        if ($search->isNotEmpty()) {
            $query->whereRaw('LOWER(title) LIKE ?', ['%'.strtolower($search->value()).'%']);
        }

        if ($contentType->isNotEmpty() && array_key_exists($contentType->value(), ContentItem::CONTENT_TYPES)) {
            $query->where('content_type', $contentType->value());
        }

        if ($status->isNotEmpty() && array_key_exists($status->value(), ContentItem::STATUSES)) {
            $query->where('status', $status->value());
        }

        if ($priority->isNotEmpty() && array_key_exists($priority->value(), ContentItem::PRIORITIES)) {
            $query->where('priority', $priority->value());
        }

        if ($programme->isNotEmpty()) {
            $query->whereRaw('LOWER(programme) LIKE ?', ['%'.strtolower($programme->value()).'%']);
        }

        if ($dateFrom->isNotEmpty()) {
            $query->whereDate('created_at', '>=', $dateFrom->value());
        }

        if ($dateTo->isNotEmpty()) {
            $query->whereDate('created_at', '<=', $dateTo->value());
        }

        $content = $query->paginate(10)->withQueryString();

        $statistics = [
            'total' => ContentItem::count(),
            'drafts' => ContentItem::where('status', 'draft')->count(),
            'inProduction' => ContentItem::where('status', 'in_production')->count(),
            'underReview' => ContentItem::where('status', 'in_review')->count(),
            'approved' => ContentItem::where('status', 'approved')->count(),
            'published' => ContentItem::where('status', 'published')->count(),
        ];

        return Inertia::render('content-studio/index', [
            'content' => $content,
            'statistics' => $statistics,
            'search' => $search->value(),
            'contentType' => $contentType->value(),
            'status' => $status->value(),
            'priority' => $priority->value(),
            'programme' => $programme->value(),
            'dateFrom' => $dateFrom->value(),
            'dateTo' => $dateTo->value(),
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

    /**
     * Display the specified content item.
     */
    public function show(ContentItem $contentItem): Response
    {
        $contentItem->load(['creator', 'statusHistories.changedBy']);

        return Inertia::render('content-studio/show', [
            'content' => $contentItem,
            'contentTypes' => ContentItem::CONTENT_TYPES,
            'priorities' => ContentItem::PRIORITIES,
            'statuses' => ContentItem::STATUSES,
        ]);
    }

    /**
     * Show the form for editing the specified content item.
     */
    public function edit(ContentItem $contentItem): Response
    {
        $this->authorize('update', $contentItem);

        $scheduledAt = $contentItem->scheduled_at
            ? Carbon::parse($contentItem->scheduled_at)
                ->setTimezone(config('app.timezone'))
                ->format('Y-m-d\TH:i')
            : null;

        return Inertia::render('content-studio/edit', [
            'content' => $contentItem,
            'scheduledAt' => $scheduledAt,
            'contentTypes' => ContentItem::CONTENT_TYPES,
            'priorities' => ContentItem::PRIORITIES,
        ]);
    }

    /**
     * Update the specified content item in storage.
     */
    public function update(ContentUpdateRequest $request, ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('update', $contentItem);

        $validated = $request->validated();

        $contentItem->update([
            'title' => $validated['title'],
            'content_type' => $validated['content_type'],
            'programme' => $validated['programme'] ?? null,
            'summary' => $validated['summary'] ?? null,
            'body' => $validated['body'] ?? null,
            'priority' => $validated['priority'],
            'scheduled_at' => $validated['scheduled_at'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content item updated.'),
        ]);

        return to_route('content-studio.show', $contentItem);
    }

    /**
     * Remove the specified content item from storage.
     */
    public function destroy(ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('delete', $contentItem);

        $contentItem->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content item deleted.'),
        ]);

        return to_route('content-studio.index');
    }

    /**
     * Submit content into production (Draft -> In Production).
     */
    public function submitToProduction(ContentWorkflowRequest $request, ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('submitToProduction', $contentItem);

        $validated = $request->validatedWorkflow();

        $contentItem->update(['status' => 'in_production']);

        ContentStatusHistory::create([
            'content_item_id' => $contentItem->id,
            'from_status' => 'draft',
            'to_status' => 'in_production',
            'comment' => $validated['comment'],
            'changed_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content submitted to production.'),
        ]);

        return to_route('content-studio.show', $contentItem);
    }

    /**
     * Submit content for review (In Production -> In Review).
     */
    public function submitForReview(ContentWorkflowRequest $request, ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('submitForReview', $contentItem);

        $validated = $request->validatedWorkflow();

        $contentItem->update(['status' => 'in_review']);

        ContentStatusHistory::create([
            'content_item_id' => $contentItem->id,
            'from_status' => 'in_production',
            'to_status' => 'in_review',
            'comment' => $validated['comment'],
            'changed_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content submitted for review.'),
        ]);

        return to_route('content-studio.show', $contentItem);
    }

    /**
     * Approve content (In Review -> Approved).
     */
    public function approve(ContentWorkflowRequest $request, ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('approve', $contentItem);

        $validated = $request->validatedWorkflow();

        $contentItem->update(['status' => 'approved']);

        ContentStatusHistory::create([
            'content_item_id' => $contentItem->id,
            'from_status' => 'in_review',
            'to_status' => 'approved',
            'comment' => $validated['comment'],
            'changed_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content approved.'),
        ]);

        return to_route('content-studio.show', $contentItem);
    }

    /**
     * Request revisions (In Review -> In Production).
     */
    public function requestRevisions(ContentWorkflowRequest $request, ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('requestRevisions', $contentItem);

        $validated = $request->validatedWorkflow();

        $contentItem->update(['status' => 'in_production']);

        ContentStatusHistory::create([
            'content_item_id' => $contentItem->id,
            'from_status' => 'in_review',
            'to_status' => 'in_production',
            'comment' => $validated['comment'],
            'changed_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Revision requested.'),
        ]);

        return to_route('content-studio.show', $contentItem);
    }

    /**
     * Publish content (Approved -> Published).
     */
    public function publish(ContentWorkflowRequest $request, ContentItem $contentItem): RedirectResponse
    {
        $this->authorize('publish', $contentItem);

        $validated = $request->validatedWorkflow();

        $contentItem->update(['status' => 'published']);

        ContentStatusHistory::create([
            'content_item_id' => $contentItem->id,
            'from_status' => 'approved',
            'to_status' => 'published',
            'comment' => $validated['comment'],
            'changed_by' => $request->user()->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Content published.'),
        ]);

        return to_route('content-studio.show', $contentItem);
    }
}
