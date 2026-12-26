# ZERFEXX: LIGHT WARS

A small, original 3D online arena-combat prototype built with Three.js, Node.js and Socket.IO.

## Run locally
1. Install Node.js 18 or newer.
2. Extract this folder.
3. In this folder run `npm install`
4. Run `npm start`
5. Open `http://localhost:3000`

## Play with friends over the internet
Deploy this project to a Node.js host that supports persistent WebSocket connections (for example a Node-capable app host). Set the start command to `npm start` and expose the port from `process.env.PORT`. Share the public HTTPS URL with friends. One player creates a room and shares the displayed room code; others enter it and press JOIN.

For same-Wi-Fi testing, open `http://YOUR-COMPUTER-LAN-IP:3000` on each phone. Ensure the computer firewall permits inbound connections on port 3000.

## Controls
- Desktop: WASD / arrow keys to move; click or press FIRE to shoot.
- Mobile: drag the left joystick; tap FIRE; JUMP gives a short hop.
- Shoot button targets the nearest opponent within range.

## Included
- Room creation and room-code joining
- Quick-match room assignment
- Up to 10 players per room
- FFA, TDM and Practice room labels
- Synchronized movement, health, respawns and score
- Original neon arena geometry and simple 3D characters
- Mobile touch controls

## Prototype limitations
This is a starter prototype, not a production-ready competitive game. The server validates room membership, movement bounds and shot distance, but needs stronger rate limiting, server-side movement simulation, proper team spawn rules, account authentication, persistence, matchmaking queues, lag compensation, and production monitoring before public release. Practice mode is currently a room label; there are no AI bots. The jump is a local visual effect. TDM prevents friendly fire but does not yet implement team score rounds. The visual weapon is represented by a simple nearest-target energy hit, not projectile simulation.
