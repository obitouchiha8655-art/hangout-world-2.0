# Hangout World 2.0 — Android-first online room prototype

## Deploy update
1. Extract this ZIP on your phone.
2. In your existing GitHub `hangout-world` repository, replace `public/index.html` and `public/game.js` with these updated files (keep `server.js` and `package.json`).
3. Commit changes. Render should redeploy automatically.

## Run
Node 18+: `npm install`, then `npm start`.

## Controls
- Landscape layout; use Fullscreen to request landscape orientation where supported.
- Left joystick moves the character.
- Drag the right side of the screen to rotate the camera.
- Chat button opens/closes chat.
- TV / YouTube opens link input; embedded video is projected onto the in-room TV screen.
- Sofa interaction when standing near sofa.
- WASD/arrow keys and E/Space work on keyboard.

## Honest prototype limits
- Multiplayer movement and chat use Socket.IO when hosted on a WebSocket-capable server.
- For everyone to watch the same video at the same playback position, a synchronized room playback controller is still required. This version places the selected embed on the TV locally for the player who selects it.
- YouTube may disable embedding for some videos.
- Character and room use improved Three.js procedural/stylized assets, not photorealistic rigged models. Production realism requires licensed 3D models, animation rigs and optimization.
- Public launch needs moderation, abuse prevention, validation, persistence and testing on multiple devices.
