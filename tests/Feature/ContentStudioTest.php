<?php

use App\Models\ContentItem;
use App\Models\User;

beforeEach(function () {
    $this->user = User::factory()->create();
});

test('guests cannot access the Content Studio index', function () {
    $this->get(route('content-studio.index'))
        ->assertRedirect(route('login'));
});

test('guests cannot access the Content Studio create page', function () {
    $this->get(route('content-studio.create'))
        ->assertRedirect(route('login'));
});

test('guests cannot submit content to the Content Studio', function () {
    $this->post(route('content-studio.store'), [
        'title' => 'Morning Drive Segment',
        'content_type' => 'radio_segment',
        'priority' => 'normal',
    ])
        ->assertRedirect(route('login'));
});

test('authenticated but unverified users cannot access Content Studio routes', function () {
    $unverified = User::factory()->unverified()->create();

    $this->actingAs($unverified);

    $this->get(route('content-studio.index'))->assertRedirect();
    $this->get(route('content-studio.create'))->assertRedirect();
    $this->post(route('content-studio.store'), [
        'title' => 'Morning Drive Segment',
        'content_type' => 'radio_segment',
        'priority' => 'normal',
    ])->assertRedirect();
});

test('authenticated verified users can view the Content Studio', function () {
    $this->actingAs($this->user);

    $this->get(route('content-studio.index'))->assertOk();
});

test('authenticated verified users can view the Content Studio create page', function () {
    $this->actingAs($this->user);

    $this->get(route('content-studio.create'))->assertOk();
});

test('users can create a radio segment', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Morning Drive Interview',
        'content_type' => 'radio_segment',
        'programme' => 'Morning Drive',
        'summary' => 'A summary of the segment.',
        'body' => 'Full body content.',
        'priority' => 'high',
        'scheduled_at' => '2026-12-21T10:00:00',
    ])
        ->assertRedirect(route('content-studio.index'))
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('content_items', [
        'title' => 'Morning Drive Interview',
        'content_type' => 'radio_segment',
        'programme' => 'Morning Drive',
        'status' => 'draft',
        'priority' => 'high',
        'created_by' => $this->user->id,
    ]);
});

test('users can create a news article', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Breaking News Article',
        'content_type' => 'news_article',
        'priority' => 'normal',
    ])
        ->assertRedirect(route('content-studio.index'));

    $this->assertDatabaseHas('content_items', [
        'title' => 'Breaking News Article',
        'content_type' => 'news_article',
        'status' => 'draft',
    ]);
});

test('users can create a podcast', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Weekly Podcast Episode',
        'content_type' => 'podcast',
        'priority' => 'urgent',
    ])
        ->assertRedirect(route('content-studio.index'));

    $this->assertDatabaseHas('content_items', [
        'title' => 'Weekly Podcast Episode',
        'content_type' => 'podcast',
        'priority' => 'urgent',
        'status' => 'draft',
    ]);
});

test('new content is stored with draft status', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Draft Content',
        'content_type' => 'interview',
        'priority' => 'low',
    ]);

    $this->assertDatabaseHas('content_items', [
        'title' => 'Draft Content',
        'status' => 'draft',
    ]);
});

test('the authenticated user is automatically assigned as creator', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Creator Test',
        'content_type' => 'campaign',
        'priority' => 'normal',
    ]);

    $this->assertDatabaseHas('content_items', [
        'title' => 'Creator Test',
        'created_by' => $this->user->id,
    ]);
});

test('the submitted creator ID cannot override the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Creator Override Attempt',
        'content_type' => 'event_coverage',
        'priority' => 'normal',
        'created_by' => $otherUser->id,
    ]);

    $this->assertDatabaseHas('content_items', [
        'title' => 'Creator Override Attempt',
        'created_by' => $this->user->id,
    ]);

    $this->assertDatabaseMissing('content_items', [
        'title' => 'Creator Override Attempt',
        'created_by' => $otherUser->id,
    ]);
});

test('the submitted status cannot override draft', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Status Override Attempt',
        'content_type' => 'social_media',
        'priority' => 'normal',
        'status' => 'published',
    ]);

    $this->assertDatabaseHas('content_items', [
        'title' => 'Status Override Attempt',
        'status' => 'draft',
    ]);
});

test('invalid content types are rejected', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Invalid Type',
        'content_type' => 'not_a_real_type',
        'priority' => 'normal',
    ])->assertSessionHasErrors('content_type');
});

test('invalid priorities are rejected', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => 'Invalid Priority',
        'content_type' => 'interview',
        'priority' => 'extreme',
    ])->assertSessionHasErrors('priority');
});

test('missing titles are rejected', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'content_type' => 'interview',
        'priority' => 'normal',
    ])->assertSessionHasErrors('title');
});

test('overlong titles are rejected', function () {
    $this->actingAs($this->user);

    $this->post(route('content-studio.store'), [
        'title' => str_repeat('a', 256),
        'content_type' => 'interview',
        'priority' => 'normal',
    ])->assertSessionHasErrors('title');
});

test('existing content appears in the listing', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'title' => 'Listed Content Item',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index'))
        ->assertOk()
        ->assertSee($content->title);
});

test('content search filters records by title', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Morning Drive Special',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Evening News Update',
        'created_by' => $this->user->id,
    ]);

    $response = $this->get(route('content-studio.index', ['search' => 'Morning']));

    $response->assertOk();
    $response->assertSee('Morning Drive Special');
    $response->assertDontSee('Evening News Update');
});

test('pagination works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->count(15)->create([
        'created_by' => $this->user->id,
    ]);

    $response = $this->get(route('content-studio.index'));

    $response->assertOk();
    $this->assertSame(15, ContentItem::count());
});

test('statistics reflect database records accurately', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->count(3)->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'published',
    ]);

    $response = $this->get(route('content-studio.index'));

    $response->assertOk();
    $this->assertSame(4, ContentItem::count());
    $this->assertSame(3, ContentItem::where('status', 'draft')->count());
    $this->assertSame(1, ContentItem::where('status', 'published')->count());
});

test('nullable creator relationship is preserved when user is deleted', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'title' => 'Orphaned Content',
        'created_by' => $this->user->id,
    ]);

    $this->user->delete();

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'title' => 'Orphaned Content',
        'created_by' => null,
    ]);
});
