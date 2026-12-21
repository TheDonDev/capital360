<?php

namespace Database\Factories;

use App\Models\ContentItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ContentItem>
 */
class ContentItemFactory extends Factory
{
    /**
     * The current model being used by the factory.
     */
    protected $model = ContentItem::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'content_type' => fake()->randomElement([
                'radio_segment',
                'interview',
                'news_article',
                'podcast',
                'social_media',
                'campaign',
                'event_coverage',
            ]),
            'programme' => fake()->optional()->sentence(2),
            'summary' => fake()->optional()->sentence(),
            'body' => fake()->optional()->paragraph(),
            'status' => 'draft',
            'priority' => fake()->randomElement([
                'low',
                'normal',
                'high',
                'urgent',
            ]),
            'scheduled_at' => fake()->optional()->dateTimeBetween('now', '+30 days'),
            'created_by' => null,
        ];
    }
}
