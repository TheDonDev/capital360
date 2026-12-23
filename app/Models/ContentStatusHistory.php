<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $content_item_id
 * @property string|null $from_status
 * @property string $to_status
 * @property string|null $comment
 * @property int $changed_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read \App\Models\ContentItem $contentItem
 * @property-read \App\Models\User $changedBy
 */
#[Fillable(['content_item_id', 'from_status', 'to_status', 'comment', 'changed_by'])]
class ContentStatusHistory extends Model
{
    /**
     * Get the content item this history entry belongs to.
     */
    public function contentItem(): BelongsTo
    {
        return $this->belongsTo(ContentItem::class, 'content_item_id');
    }

    /**
     * Get the user who performed the status change.
     */
    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
