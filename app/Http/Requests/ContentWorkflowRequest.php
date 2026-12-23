<?php

namespace App\Http\Requests;

use App\Models\ContentItem;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

class ContentWorkflowRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        $contentItem = $this->route('contentItem');
        $action = $this->route('action') ?? $this->input('action');

        if ($user === null || $contentItem === null) {
            return false;
        }

        return match ($action) {
            'submit_to_production' => Gate::allows('submitToProduction', $contentItem),
            'submit_for_review' => Gate::allows('submitForReview', $contentItem),
            'approve' => Gate::allows('approve', $contentItem),
            'request_revisions' => Gate::allows('requestRevisions', $contentItem),
            'publish' => Gate::allows('publish', $contentItem),
            default => false,
        };
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $action = $this->route('action') ?? $this->input('action');

        $rules = [
            'action' => ['required', 'string', 'in:submit_to_production,submit_for_review,approve,request_revisions,publish'],
        ];

        // Comment is required for revision requests.
        if ($action === 'request_revisions') {
            $rules['comment'] = ['required', 'string', 'max:1000'];
        } else {
            $rules['comment'] = ['nullable', 'string', 'max:1000'];
        }

        return $rules;
    }

    /**
     * Get the validated workflow transition data.
     *
     * @return array{action: string, comment: string|null}
     */
    public function validatedWorkflow(): array
    {
        $validated = $this->validated();

        return [
            'action' => $validated['action'],
            'comment' => $validated['comment'] ?? null,
        ];
    }
}
