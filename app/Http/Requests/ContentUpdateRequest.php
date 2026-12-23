<?php

namespace App\Http\Requests;

use App\Models\ContentItem;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ContentUpdateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'content_type' => ['required', 'string', 'in:'.implode(',', array_keys(ContentItem::CONTENT_TYPES))],
            'programme' => ['nullable', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
            'body' => ['nullable', 'string'],
            'priority' => ['required', 'string', 'in:'.implode(',', array_keys(ContentItem::PRIORITIES))],
            'scheduled_at' => ['nullable', 'date'],
        ];
    }
}
