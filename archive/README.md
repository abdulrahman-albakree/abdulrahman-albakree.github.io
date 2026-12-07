# Archive

Hidden works, posts and reels that are no longer on the site. Nothing here is deleted.

- `content/` has the JSON entry for each item, with its `excludedReason`.
- `media/` has its videos and images.

To bring one back:

1. Move its JSON back to `src/content/<type>/`.
2. Move its media back to `public/media/`.
3. Set `"published": true` in the JSON.
