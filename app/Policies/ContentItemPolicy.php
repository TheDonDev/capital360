<?php

namespace App\Policies;

use App\Models\ContentItem;
use App\Models\User;
use App\Models\Role;

class ContentItemPolicy
{
    /**
     * Determine whether the user can view any content item.
     */
    public function viewAny(User $user): bool
    {
        return $user !== null;
    }

    /**
     * Determine whether the user can view the content item.
     */
    public function view(User $user, ContentItem $contentItem): bool
    {
        return $user !== null;
    }

    /**
     * Determine whether the user can create content items.
     */
    public function create(User $user): bool
    {
        return $user !== null && $user->hasRole(Role::ROLES['creator'] ?? 'creator');
    }

    /**
     * Determine whether the user can update the content item.
     */
    public function update(User $user, ContentItem $contentItem): bool
    {
        if ($user === null || $contentItem->created_by === null) {
            return false;
        }

        $isCreator = $contentItem->created_by === $user->id;

        if ($user->hasRole('administrator') && ! $user->hasAnyRole(['creator', 'editor', 'approver'])) {
            return false;
        }

        if ($isCreator) {
            return in_array($contentItem->status, ['draft', 'in_production'], true);
        }

        if ($user->hasRole('editor')) {
            return $contentItem->status === 'in_production';
        }

        return false;
    }

    /**
     * Determine whether the user can delete the content item.
     */
    public function delete(User $user, ContentItem $contentItem): bool
    {
        if ($user === null || $contentItem->created_by === null) {
            return false;
        }

        // Only the creator can delete, and only while content is in Draft.
        return $contentItem->created_by === $user->id
            && $user->hasRole('creator')
            && $contentItem->status === 'draft';
    }

    /**
     * Determine whether the user can submit content to production.
     */
    public function submitToProduction(User $user, ContentItem $contentItem): bool
    {
        if ($user === null || $contentItem->created_by === null) {
            return false;
        }

        // Creator submits their own Draft content.
        if ($contentItem->created_by === $user->id && $user->hasRole('creator')) {
            return $contentItem->status === 'draft';
        }

        // Editor can submit any Draft content.
        if ($user->hasRole('editor')) {
            return $contentItem->status === 'draft';
        }

        return false;
    }

    /**
     * Determine whether the user can submit content for review.
     */
    public function submitForReview(User $user, ContentItem $contentItem): bool
    {
        if ($user === null) {
            return false;
        }

        // Editor moves In Production content to In Review.
        return $user->hasRole('editor')
            && $contentItem->status === 'in_production';
    }

    /**
     * Determine whether the user can approve content.
     */
    public function approve(User $user, ContentItem $contentItem): bool
    {
        if ($user === null) {
            return false;
        }

        // Approver approves In Review content.
        return $user->hasRole('approver')
            && $contentItem->status === 'in_review';
    }

    /**
     * Determine whether the user can request revisions.
     */
    public function requestRevisions(User $user, ContentItem $contentItem): bool
    {
        if ($user === null) {
            return false;
        }

        // Editor or Approver requests revisions on In Review content.
        return $user->hasAnyRole(['editor', 'approver'])
            && $contentItem->status === 'in_review';
    }

    /**
     * Determine whether the user can publish content.
     */
    public function publish(User $user, ContentItem $contentItem): bool
    {
        if ($user === null) {
            return false;
        }

        // Approver publishes Approved content.
        return $user->hasRole('approver')
            && $contentItem->status === 'approved';
    }
}
