<?php

namespace App\Http\Controllers;

use App\Models\Game;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GameController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $games = Game::query()
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Game $game) => $this->formatGame($game));

        return response()->json(['games' => $games]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'genre' => ['required', 'string', 'max:255'],
            'platform' => ['required', 'string', 'in:PC,Console,Mobile'],
            'status' => ['required', 'string', 'in:Playing,Backlog,Finished'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'review' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'image', 'mimes:jpeg,jpg,png', 'max:5120'],
        ]);

        $coverPath = null;
        if ($request->hasFile('cover_image')) {
            $coverPath = $request->file('cover_image')->store('covers', 'public');
        }

        $game = Game::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'genre' => $validated['genre'],
            'platform' => $validated['platform'],
            'status' => $validated['status'],
            'rating' => $validated['rating'] ?? null,
            'review' => $validated['review'] ?? null,
            'cover_image' => $coverPath,
        ]);

        return response()->json([
            'message' => 'Game saved successfully.',
            'game' => $this->formatGame($game),
        ], 201);
    }

    public function show(Request $request, Game $game): JsonResponse
    {
        $this->authorizeGame($request, $game);

        return response()->json(['game' => $this->formatGame($game)]);
    }

    public function update(Request $request, Game $game): JsonResponse
    {
        $this->authorizeGame($request, $game);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'genre' => ['required', 'string', 'max:255'],
            'platform' => ['required', 'string', 'in:PC,Console,Mobile'],
            'status' => ['required', 'string', 'in:Playing,Backlog,Finished'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'review' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'image', 'mimes:jpeg,jpg,png', 'max:5120'],
        ]);

        if ($request->hasFile('cover_image')) {
            if ($game->cover_image) {
                Storage::disk('public')->delete($game->cover_image);
            }
            $game->cover_image = $request->file('cover_image')->store('covers', 'public');
        }

        $game->update([
            'title' => $validated['title'],
            'genre' => $validated['genre'],
            'platform' => $validated['platform'],
            'status' => $validated['status'],
            'rating' => $validated['rating'] ?? null,
            'review' => $validated['review'] ?? null,
        ]);

        return response()->json([
            'message' => 'Game updated successfully.',
            'game' => $this->formatGame($game->fresh()),
        ]);
    }

    public function destroy(Request $request, Game $game): JsonResponse
    {
        $this->authorizeGame($request, $game);

        if ($game->cover_image) {
            Storage::disk('public')->delete($game->cover_image);
        }

        $game->delete();

        return response()->json([
            'message' => 'Game deleted successfully.',
        ]);
    }

    private function authorizeGame(Request $request, Game $game): void
    {
        if ($game->user_id !== $request->user()->id) {
            abort(404);
        }
    }

    private function formatGame(Game $game): array
    {
        return [
            'id' => $game->id,
            'title' => $game->title,
            'genre' => $game->genre,
            'platform' => $game->platform,
            'status' => $game->status,
            'rating' => $game->rating,
            'review' => $game->review,
            'cover_image' => $game->cover_image,
            'cover_image_url' => $game->cover_image
                ? url(Storage::url($game->cover_image))
                : null,
            'created_at' => $game->created_at,
            'updated_at' => $game->updated_at,
        ];
    }
}
