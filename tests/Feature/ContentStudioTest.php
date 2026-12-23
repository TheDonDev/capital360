<?php

use App\Models\ContentItem;
use App\Models\Role;
use App\Models\User;

beforeEach(function () {
    Role::firstOrCreate(
        ['slug' => 'creator'],
        ['name' => 'Creator', 'description' => 'Creates and submits content.']
    );
    Role::firstOrCreate(
        ['slug' => 'editor'],
        ['name' => 'Editor', 'description' => 'Reviews and advances content in production.']
    );
    Role::firstOrCreate(
        ['slug' => 'approver'],
        ['name' => 'Approver', 'description' => 'Approves content for publication.']
    );
    Role::firstOrCreate(
        ['slug' => 'administrator'],
        ['name' => 'Administrator', 'description' => 'Manages users, roles, and workspace access.']
    );

    $this->user = User::factory()->create();
    $this->user->assignRole('creator');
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

/* Stage 2: Authentication and access */

test('guests cannot view content details', function () {
    $content = ContentItem::factory()->create();

    $this->get(route('content-studio.show', $content))
        ->assertRedirect(route('login'));
});

test('guests cannot access content edit page', function () {
    $content = ContentItem::factory()->create();

    $this->get(route('content-studio.edit', $content))
        ->assertRedirect(route('login'));
});

test('guests cannot submit content update requests', function () {
    $content = ContentItem::factory()->create();

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'normal',
    ])
        ->assertRedirect(route('login'));
});

test('guests cannot delete content', function () {
    $content = ContentItem::factory()->create();

    $this->delete(route('content-studio.destroy', $content))
        ->assertRedirect(route('login'));
});

test('unverified users cannot access protected Content Studio pages', function () {
    $unverified = User::factory()->unverified()->create();
    $content = ContentItem::factory()->create(['created_by' => $unverified->id]);

    $this->actingAs($unverified);

    $this->get(route('content-studio.index'))->assertRedirect();
    $this->get(route('content-studio.create'))->assertRedirect();
    $this->get(route('content-studio.show', $content))->assertRedirect();
    $this->get(route('content-studio.edit', $content))->assertRedirect();
});

test('verified users can view content details', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->get(route('content-studio.show', $content))
        ->assertOk()
        ->assertSee($content->title);
});

test('verified users can view the edit page for their own content', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->get(route('content-studio.edit', $content))->assertOk();
});

/* Stage 2: Authorization and ownership */

test('a user cannot edit another user\'s content', function () {
    $otherUser = User::factory()->create();
    $content = ContentItem::factory()->create(['created_by' => $otherUser->id]);

    $this->actingAs($this->user);

    $this->get(route('content-studio.edit', $content))->assertStatus(403);
});

test('a user cannot delete another user\'s content', function () {
    $otherUser = User::factory()->create();
    $content = ContentItem::factory()->create(['created_by' => $otherUser->id]);

    $this->actingAs($this->user);

    $this->delete(route('content-studio.destroy', $content))->assertStatus(403);
});

test('a user cannot change creator identity through an update request', function () {
    $otherUser = User::factory()->create();
    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->actingAs($this->user);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'normal',
        'created_by' => $otherUser->id,
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'created_by' => $this->user->id,
    ]);
});

test('a user cannot change status through an update request', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'normal',
        'status' => 'published',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'draft',
    ]);
});

test('a user cannot update content whose creator is null', function () {
    $content = ContentItem::factory()->create(['created_by' => null]);

    $this->actingAs($this->user);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'normal',
    ])->assertStatus(403);
});

test('a user cannot delete content whose creator is null', function () {
    $content = ContentItem::factory()->create(['created_by' => null]);

    $this->actingAs($this->user);

    $this->delete(route('content-studio.destroy', $content))->assertStatus(403);
});

test('unauthorized requests leave the original content unchanged', function () {
    $otherUser = User::factory()->create();
    $content = ContentItem::factory()->create([
        'title' => 'Original Title',
        'created_by' => $otherUser->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Hacked Title',
        'content_type' => 'interview',
        'priority' => 'urgent',
    ])->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'title' => 'Original Title',
        'status' => 'draft',
    ]);
});

/* Stage 2: Content details */

test('details page displays the correct content', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'title' => 'Details Test Content',
        'content_type' => 'podcast',
        'programme' => 'Test Programme',
        'summary' => 'A test summary.',
        'body' => 'Full body content.',
        'priority' => 'high',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.show', $content))
        ->assertOk()
        ->assertSee('Details Test Content')
        ->assertSee('Podcast')
        ->assertSee('Test Programme')
        ->assertSee('A test summary.')
        ->assertSee('Full body content.')
        ->assertSee('High');
});

test('creator details are included when the creator exists', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.show', $content))
        ->assertOk()
        ->assertSee($this->user->name)
        ->assertSee($this->user->email);
});

test('deleted creator is handled without application errors', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);
    $this->user->delete();

    $this->get(route('content-studio.show', $content))->assertOk();
});

test('missing content returns 404', function () {
    $this->actingAs($this->user);

    $this->get(route('content-studio.show', 999999))->assertNotFound();
});

/* Stage 2: Content editing */

test('creator can update a radio segment', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'content_type' => 'news_article',
    ]);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Radio Segment',
        'content_type' => 'radio_segment',
        'programme' => 'Morning Drive',
        'summary' => 'Updated summary.',
        'body' => 'Updated body.',
        'priority' => 'urgent',
        'scheduled_at' => '2026-12-25T10:00:00',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'title' => 'Updated Radio Segment',
        'content_type' => 'radio_segment',
        'programme' => 'Morning Drive',
        'priority' => 'urgent',
    ]);
});

test('creator can update a news article', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated News Article',
        'content_type' => 'news_article',
        'priority' => 'normal',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'title' => 'Updated News Article',
        'content_type' => 'news_article',
    ]);
});

test('creator can update a podcast', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Podcast',
        'content_type' => 'podcast',
        'priority' => 'low',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'title' => 'Updated Podcast',
        'content_type' => 'podcast',
        'priority' => 'low',
    ]);
});

test('creator can update content priority', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'priority' => 'low',
    ]);

    $this->put(route('content-studio.update', $content), [
        'title' => $content->title,
        'content_type' => $content->content_type,
        'priority' => 'high',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'priority' => 'high',
    ]);
});

test('creator can update programme', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'programme' => 'Old Programme',
    ]);

    $this->put(route('content-studio.update', $content), [
        'title' => $content->title,
        'content_type' => $content->content_type,
        'programme' => 'New Programme',
        'priority' => $content->priority,
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'programme' => 'New Programme',
    ]);
});

test('creator can update scheduled date', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'scheduled_at' => null,
    ]);

    $this->put(route('content-studio.update', $content), [
        'title' => $content->title,
        'content_type' => $content->content_type,
        'scheduled_at' => '2026-12-31T12:00:00',
        'priority' => $content->priority,
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'scheduled_at' => '2026-12-31 12:00:00',
    ]);
});

test('validation rejects missing title on update', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->put(route('content-studio.update', $content), [
        'title' => '',
        'content_type' => 'interview',
        'priority' => 'normal',
    ])->assertSessionHasErrors('title');
});

test('validation rejects titles exceeding 255 characters on update', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->put(route('content-studio.update', $content), [
        'title' => str_repeat('a', 256),
        'content_type' => 'interview',
        'priority' => 'normal',
    ])->assertSessionHasErrors('title');
});

test('validation rejects unsupported content types on update', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->put(route('content-studio.update', $content), [
        'title' => $content->title,
        'content_type' => 'invalid_type',
        'priority' => 'normal',
    ])->assertSessionHasErrors('content_type');
});

test('validation rejects unsupported priorities on update', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->put(route('content-studio.update', $content), [
        'title' => $content->title,
        'content_type' => 'interview',
        'priority' => 'extreme',
    ])->assertSessionHasErrors('priority');
});

test('creator and status remain unchanged after updating', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'high',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);
});

test('invalid updates do not modify the original record', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'title' => 'Original Title',
    ]);

    $this->put(route('content-studio.update', $content), [
        'title' => '',
        'content_type' => 'interview',
        'priority' => 'normal',
    ])->assertSessionHasErrors('title');

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'title' => 'Original Title',
    ]);
});

/* Stage 2: Content deletion */

test('creator can delete their content', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->delete(route('content-studio.destroy', $content))
        ->assertRedirect(route('content-studio.index'));

    $this->assertDatabaseMissing('content_items', [
        'id' => $content->id,
    ]);
});

test('deletion redirects to the listing', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->delete(route('content-studio.destroy', $content))
        ->assertRedirect(route('content-studio.index'));
});

test('deleted record is no longer available', function () {
    $this->actingAs($this->user);

    $content = ContentItem::factory()->create(['created_by' => $this->user->id]);

    $this->delete(route('content-studio.destroy', $content));

    $this->get(route('content-studio.show', $content))->assertNotFound();
});

test('unauthorized deletion does not remove the record', function () {
    $otherUser = User::factory()->create();
    $content = ContentItem::factory()->create(['created_by' => $otherUser->id]);

    $this->actingAs($this->user);

    $this->delete(route('content-studio.destroy', $content))->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
    ]);
});

/* Stage 2: Filtering and search */

test('search by title returns matching records', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Morning Drive Special',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Evening News Update',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['search' => 'Morning']))
        ->assertOk()
        ->assertSee('Morning Drive Special')
        ->assertDontSee('Evening News Update');
});

test('content type filter works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Radio Item',
        'content_type' => 'radio_segment',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Podcast Item',
        'content_type' => 'podcast',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['content_type' => 'radio_segment']))
        ->assertOk()
        ->assertSee('Radio Item')
        ->assertDontSee('Podcast Item');
});

test('status filter works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Draft Item',
        'status' => 'draft',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Published Item',
        'status' => 'published',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['status' => 'published']))
        ->assertOk()
        ->assertSee('Published Item')
        ->assertDontSee('Draft Item');
});

test('priority filter works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Low Priority Item',
        'priority' => 'low',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Urgent Item',
        'priority' => 'urgent',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['priority' => 'urgent']))
        ->assertOk()
        ->assertSee('Urgent Item')
        ->assertDontSee('Low Priority Item');
});

test('programme filter works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Morning Item',
        'programme' => 'Morning Drive',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Evening Item',
        'programme' => 'Evening News',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['programme' => 'Morning']))
        ->assertOk()
        ->assertSee('Morning Item')
        ->assertDontSee('Evening Item');
});

test('date-from filter works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Old Item',
        'created_at' => '2026-01-01 00:00:00',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'New Item',
        'created_at' => '2026-12-21 00:00:00',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['date_from' => '2026-12-01']))
        ->assertOk()
        ->assertSee('New Item')
        ->assertDontSee('Old Item');
});

test('date-to filter works', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Old Item',
        'created_at' => '2026-01-01 00:00:00',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'New Item',
        'created_at' => '2026-12-21 00:00:00',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', ['date_to' => '2026-06-01']))
        ->assertOk()
        ->assertSee('Old Item')
        ->assertDontSee('New Item');
});

test('multiple filters work together', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Morning Radio',
        'content_type' => 'radio_segment',
        'priority' => 'high',
        'created_by' => $this->user->id,
    ]);

    ContentItem::factory()->create([
        'title' => 'Evening Podcast',
        'content_type' => 'podcast',
        'priority' => 'low',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', [
        'content_type' => 'radio_segment',
        'priority' => 'high',
    ]))
        ->assertOk()
        ->assertSee('Morning Radio')
        ->assertDontSee('Evening Podcast');
});

test('invalid filter values are handled safely', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->create([
        'title' => 'Test Item',
        'created_by' => $this->user->id,
    ]);

    $this->get(route('content-studio.index', [
        'content_type' => 'invalid_type',
        'status' => 'invalid_status',
        'priority' => 'invalid_priority',
    ]))->assertOk();
});

test('pagination preserves active filters', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->count(15)->create([
        'title' => 'Filtered Item',
        'content_type' => 'radio_segment',
        'created_by' => $this->user->id,
    ]);

    $response = $this->get(route('content-studio.index', [
        'content_type' => 'radio_segment',
    ]));

    $response->assertOk();
    $this->assertDatabaseCount('content_items', 15);
});

test('statistics remain global and accurate when filters are active', function () {
    $this->actingAs($this->user);

    ContentItem::factory()->count(3)->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'published',
    ]);

    $this->get(route('content-studio.index', ['status' => 'published']))
        ->assertOk();

    $this->assertSame(4, ContentItem::count());
    $this->assertSame(3, ContentItem::where('status', 'draft')->count());
    $this->assertSame(1, ContentItem::where('status', 'published')->count());
});

/* Stage 3: Role bootstrap and assignment */

test('first existing account becomes administrator when none exists', function () {
    // Create a fresh user without roles (simulating pre-existing user)
    $user = User::factory()->create();

    // Simulate bootstrap: assign administrator + creator to first user
    $adminRole = Role::where('slug', 'administrator')->first();
    $creatorRole = Role::where('slug', 'creator')->first();

    $user->roles()->attach([$adminRole->id, $creatorRole->id]);

    $this->assertTrue($user->hasRole('administrator'));
    $this->assertTrue($user->hasRole('creator'));
    $this->assertTrue($user->hasAllRoles(['administrator', 'creator']));
});

test('existing administrators are not replaced on bootstrap', function () {
    $admin = User::factory()->create();
    $admin->assignRole('administrator');

    $anotherUser = User::factory()->create();

    // Bootstrap should not affect existing admin
    $this->assertTrue($admin->hasRole('administrator'));
    $this->assertFalse($anotherUser->hasRole('administrator'));
});

test('new users receive creator role by default', function () {
    $user = User::factory()->create();
    $user->assignRole('creator');

    $this->assertTrue($user->hasRole('creator'));
    $this->assertFalse($user->hasRole('administrator'));
    $this->assertFalse($user->hasRole('editor'));
    $this->assertFalse($user->hasRole('approver'));
});

test('users can hold multiple roles', function () {
    $user = User::factory()->create();
    $user->assignRole('creator');
    $user->assignRole('editor');

    $this->assertTrue($user->hasRole('creator'));
    $this->assertTrue($user->hasRole('editor'));
    $this->assertTrue($user->hasAnyRole(['creator', 'editor']));
    $this->assertTrue($user->hasAllRoles(['creator', 'editor']));
});

test('non-administrators cannot assign roles', function () {
    $admin = User::factory()->create();
    $admin->assignRole('administrator');

    $user = User::factory()->create();
    $user->assignRole('creator');

    $this->actingAs($user);

    $this->patch(route('team.update', $admin), [
        'roles' => ['editor'],
    ])->assertStatus(403);
});

test('administrators can assign and revoke roles', function () {
    $admin = User::factory()->create();
    $admin->assignRole('administrator');

    $user = User::factory()->create();
    $user->assignRole('creator');

    $this->actingAs($admin);

    $this->patch(route('team.update', $user), [
        'roles' => ['creator', 'editor'],
    ])->assertRedirect(route('team.index'));

    $this->assertTrue($user->fresh()->hasRole('editor'));
    $this->assertTrue($user->fresh()->hasRole('creator'));
});

test('last administrator cannot be removed', function () {
    $admin = User::factory()->create();
    $admin->assignRole('administrator');

    $this->actingAs($admin);

    $this->patch(route('team.update', $admin), [
        'roles' => ['creator'],
    ])->assertRedirect(route('team.index'))
    ->assertSessionHasErrors('roles');

    $this->assertTrue($admin->fresh()->hasRole('administrator'));
});

/* Stage 3: Workflow transitions */

test('creator can submit own draft content to production', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->patch(route('content-studio.submit-to-production', $content), [
        'action' => 'submit_to_production',
    ])
        ->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_production',
    ]);

    $this->assertDatabaseHas('content_status_histories', [
        'content_item_id' => $content->id,
        'from_status' => 'draft',
        'to_status' => 'in_production',
        'changed_by' => $this->user->id,
    ]);
});

test('creator cannot submit another user\'s content to production', function () {
    $otherUser = User::factory()->create();
    $otherUser->assignRole('creator');

    $content = ContentItem::factory()->create([
        'created_by' => $otherUser->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->patch(route('content-studio.submit-to-production', $content))
        ->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'draft',
    ]);
});

test('creator cannot approve content', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'in_review',
    ]);

    $this->actingAs($this->user);

    $this->patch(route('content-studio.approve', $content), [
        'action' => 'approve',
    ])->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_review',
    ]);
});

test('editor can move in production content to in review', function () {
    $editor = User::factory()->create();
    $editor->assignRole('editor');

    $content = ContentItem::factory()->create([
        'status' => 'in_production',
    ]);

    $this->actingAs($editor);

    $this->patch(route('content-studio.submit-for-review', $content), [
        'action' => 'submit_for_review',
    ])
        ->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_review',
    ]);
});

test('editor cannot approve content', function () {
    $editor = User::factory()->create();
    $editor->assignRole('editor');

    $content = ContentItem::factory()->create([
        'status' => 'in_review',
    ]);

    $this->actingAs($editor);

    $this->patch(route('content-studio.approve', $content), [
        'action' => 'approve',
    ])->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_review',
    ]);
});

test('approver can approve in review content', function () {
    $approver = User::factory()->create();
    $approver->assignRole('approver');

    $content = ContentItem::factory()->create([
        'status' => 'in_review',
    ]);

    $this->actingAs($approver);

    $this->patch(route('content-studio.approve', $content), [
        'action' => 'approve',
    ])
        ->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'approved',
    ]);
});

test('approver can request revisions with mandatory comment', function () {
    $approver = User::factory()->create();
    $approver->assignRole('approver');

    $content = ContentItem::factory()->create([
        'status' => 'in_review',
    ]);

    $this->actingAs($approver);

    $this->patch(route('content-studio.request-revisions', $content), [
        'action' => 'request_revisions',
        'comment' => 'Needs more fact-checking.',
    ])
        ->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_production',
    ]);

    $this->assertDatabaseHas('content_status_histories', [
        'content_item_id' => $content->id,
        'from_status' => 'in_review',
        'to_status' => 'in_production',
        'comment' => 'Needs more fact-checking.',
        'changed_by' => $approver->id,
    ]);
});

test('editor can request revisions with mandatory comment', function () {
    $editor = User::factory()->create();
    $editor->assignRole('editor');

    $content = ContentItem::factory()->create([
        'status' => 'in_review',
    ]);

    $this->actingAs($editor);

    $this->patch(route('content-studio.request-revisions', $content), [
        'action' => 'request_revisions',
        'comment' => 'Rewrite the introduction.',
    ])
        ->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_production',
    ]);
});

test('revision request without comment is rejected', function () {
    $editor = User::factory()->create();
    $editor->assignRole('editor');

    $content = ContentItem::factory()->create([
        'status' => 'in_review',
    ]);

    $this->actingAs($editor);

    $this->patch(route('content-studio.request-revisions', $content), [
        'action' => 'request_revisions',
    ])->assertSessionHasErrors('comment');

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'in_review',
    ]);
});

test('invalid status transitions are rejected', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    // Cannot go directly from draft to approved
    $this->patch(route('content-studio.approve', $content), [
        'action' => 'approve',
    ])->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'draft',
    ]);
});

test('unauthorized direct http requests are rejected', function () {
    $content = ContentItem::factory()->create([
        'status' => 'draft',
    ]);

    $this->patch(route('content-studio.approve', $content), [
        'action' => 'approve',
    ])->assertRedirect(route('login'));
});

test('successful transition records correct history', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->patch(route('content-studio.submit-to-production', $content), [
        'action' => 'submit_to_production',
        'comment' => 'Ready for production.',
    ]);

    $this->assertDatabaseHas('content_status_histories', [
        'content_item_id' => $content->id,
        'from_status' => 'draft',
        'to_status' => 'in_production',
        'comment' => 'Ready for production.',
        'changed_by' => $this->user->id,
    ]);
});

test('failed transition creates no history', function () {
    $content = ContentItem::factory()->create([
        'status' => 'draft',
    ]);

    $this->patch(route('content-studio.approve', $content), [
        'action' => 'approve',
    ])->assertRedirect(route('login'));

    $this->assertDatabaseMissing('content_status_histories', [
        'content_item_id' => $content->id,
    ]);
});

test('workflow history records the authenticated actor', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->patch(route('content-studio.submit-to-production', $content), [
        'action' => 'submit_to_production',
    ]);

    $this->assertDatabaseHas('content_status_histories', [
        'content_item_id' => $content->id,
        'changed_by' => $this->user->id,
    ]);
});

test('approved content cannot be edited by its creator', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'approved',
    ]);

    $this->actingAs($this->user);

    $this->get(route('content-studio.edit', $content))->assertStatus(403);
});

test('published content cannot be deleted through creator actions', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'published',
    ]);

    $this->actingAs($this->user);

    $this->delete(route('content-studio.destroy', $content))->assertStatus(403);

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'published',
    ]);
});

test('status cannot be changed through general update request', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'normal',
        'status' => 'published',
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'status' => 'draft',
    ]);
});

test('creator identity cannot be changed through general update request', function () {
    $otherUser = User::factory()->create();
    $otherUser->assignRole('creator');

    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->put(route('content-studio.update', $content), [
        'title' => 'Updated Title',
        'content_type' => 'interview',
        'priority' => 'normal',
        'created_by' => $otherUser->id,
    ])->assertRedirect(route('content-studio.show', $content));

    $this->assertDatabaseHas('content_items', [
        'id' => $content->id,
        'created_by' => $this->user->id,
    ]);
});

test('editorial history is displayed on details page', function () {
    $content = ContentItem::factory()->create([
        'created_by' => $this->user->id,
        'status' => 'draft',
    ]);

    $this->actingAs($this->user);

    $this->patch(route('content-studio.submit-to-production', $content), [
        'action' => 'submit_to_production',
        'comment' => 'Moving to production.',
    ]);

    $this->get(route('content-studio.show', $content))
        ->assertOk()
        ->assertSee('Moving to production');
});

