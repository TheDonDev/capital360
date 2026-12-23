<?php

namespace App\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string $content_type
 * @property string|null $programme
 * @property string|null $summary
 * @property string|null $body
 * @property string $status
 * @property string $priority
 * @property Carbon|null $scheduled_at
 * @property int|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $creator
 */
#[Fillable(['title', 'content_type', 'programme', 'summary', 'body', 'status', 'priority', 'scheduled_at', 'created_by'])]
class ContentItem extends Model
{
    use HasFactory;

    /**
     * The content types supported by Content Studio.
     *
     * @var array<string, string>
     */
    public const CONTENT_TYPES = [
        'radio_segment' => 'Radio Segment',
        'interview' => 'Interview',
        'news_article' => 'News Article',
        'podcast' => 'Podcast',
        'social_media' => 'Social Media',
        'campaign' => 'Campaign',
        'event_coverage' => 'Event Coverage',
    ];

    /**
     * The content priorities supported by Content Studio.
     *
     * @var array<string, string>
     */
    public const PRIORITIES = [
        'low' => 'Low',
        'normal' => 'Normal',
        'high' => 'High',
        'urgent' => 'Urgent',
    ];

    /**
     * The content workflow statuses supported by Content Studio.
     *
     * @var array<string, string>
     */
    public const STATUSES = [
        'draft' => 'Draft',
        'in_production' => 'In Production',
        'in_review' => 'Under Review',
        'approved' => 'Approved',
        'published' => 'Published',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Get the user who created the content item.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the status history for the content item.
     */
    public function statusHistories(): HasMany
    {
        return $this->hasMany(ContentStatusHistory::class, 'content_item_id')
            ->latest('created_at');
    }
}
