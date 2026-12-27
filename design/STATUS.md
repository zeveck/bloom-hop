# Bloom Hop: progress

## Requests (as typed)

/gg:gamegen Make an overhead puzzle game in which you're a frog hopping from lilipad to lilipad and each one can only handle so many hops before it sinks and the goal is to hop on every lilipad, perhaps each one has a fly on it or something, and there's music and maybe a dozen level that get harder as you go. They can be generated, but, should always be possible to beat. You could also use your tongue to nudge enemies or something. There could also be turtle pads that surface and sink or fish that come up and give you power ups. When you hop to every lilipad flowers around the level all bloom and you celebrate before moving on.

/gamegen --feedback on --publish --no-confirm (run for the owner on 2026-11-13)

/gamegen --bugcheck (run for the owner on 2026-11-14, as the first try of --bugcheck)

--gamepad ("Do --gamepad everywhere"; 2026-12-11)

#1: "Pick a gold pad to leap to!" is cut off at the top (https://github.com/zeveck/bloom-hop/issues/1), with `--fix #1 --publish --no-confirm` (2026-12-12)

#2: "during the victory thing where the frog is all happy just kind of a little bit…" (https://github.com/zeveck/bloom-hop/issues/2): a false smile on the back of the happy frog's head (2026-12-27)

## Settings

- Platform: both (desktop + phone) · Target: web · Scope: medium · Budget: $20 · Rounds: 2
- Feedback: on
- Gamepad: yes
- Credit: Rich Conlan
- Game folder: dc-test (it was essentially empty)
- Available: OpenAI (imagegen2, anim8gen) ok, Gemini (nanogen) ok, ElevenLabs (audiogen) ok (restricted key; the person confirmed a paid plan, so no ElevenLabs credit is needed), node, Python + Pillow (installed this run), playwright-cli

## Phases

- [x] Brief: BRIEF.md written (Bloom Hop, turn-based grid puzzle, cozy storybook pond)
- [x] Design: GAME_DESIGN.md, 12 levels in 3 areas + Wild Pond bonus, ~23 images, 3 anims, 4 music, 17 sfx, est $11-14
- [x] Design review: 2 rounds, 53 findings all dealt with (REVIEW_LOG.md); re-read as the requester, still their game
- [x] Art, animation, audio: 17 sprites + icon, 3 backgrounds, 3 frog animations, 4 music, 19 sfx, 3 ambience; about $5.68 (ASSETS.md)
- [x] Build: rules/solver/generator, 12 levels + 150 Wild Ponds verified (tools/verify-levels.mjs), full game in game/src (not a git repo, so no commits)
- [x] Play-test: all 12 levels by real keys, level 6 by touch (taps, swipes, beetle tap), fixtures (dunk, stuck, retry-undo, dead+hint, leap, fish), wild #1/#75/#150/#151/#1000, title/howto/pause/mute/save, desktop + phone portrait/landscape, no console errors
- [x] Final review: playtester (9 findings) and bug hunter (10 findings), all fixed and re-tested; all 12 levels replayed again
- [x] Wrap up: social card, README, Pages workflow, served at http://localhost:8123
- [x] Change (2026-11-13): "Report a bug" (feedback on) in the pause menu and on the title menu, Ctrl+Shift+F shortcut, issue form; play-tested at desktop, small window and phone (both ways), all 12 solutions replayed
  - Follow-up (2026-11-13): updated the form to gh-feedback 2026.11.13-4, which fixes the phone layout itself, so the phone fix in main.js is gone and the severity choice is back (the form fits without hiding it); re-tested at 1280x720, 800x600 and phone (both ways), all 12 solutions replayed, no reports opened by accident
  - Follow-up (2026-11-14): Report a bug: updated to the fixed form (gh-feedback 2026.11.14)
- [x] Change (2026-12-11): controller support (`--gamepad`): the whole game by controller, PlayStation names first; all 12 levels and Wild Ponds play-tested with a pretend controller, keyboard solutions still win; published
- [x] Fix #1 (2026-12-12): the leap banner keeps clear of the top edge for every input (as the controller line already did); checked at 1280x720, 800x600 and phone both ways; reviewed

## Notes

- Early work done during review (rules are exact, so safe to start):
  - Style anchor accepted: game/assets/style-anchor.png (imagegen2, 2 tries)
  - mus-morning made (75 s): game/assets/audio/music/mus-morning.mp3
  - game/src/rules.js, solver.js (cycle-safe), generator.js (walk with creatures; tested: l1-l12 configs produce valid, solver-confirmed levels)

## Bug check (2026-11-14)

Sorted again on 2026-11-19 by gamegen's bar ("The bar" in review-roles.md). None fixed yet.

Worth fixing, most important first:
1. Sound may never start on iPhones: audio unlocks only on pointerdown, which iOS doesn't count as a gesture (one line: also on pointerup). Not testable here.
2. Music stays quiet after Pause, then Levels (goScreen doesn't undo setPaused). Small.
3. The opening hint bubble hides pads on the teaching levels (phone, level 1: 2 of 5 pads, one on the only solution). Small.
4. The gift bubble says "Press E" on phones (main.js:321-322; TOUCH exists). One line.
5. The victory screen overlaps on phones (count over the frog, heading and buttons over the flower ring). Medium.
6. Level select: decorations cover pads and labels at 800x600 and on a sideways phone. Small.
7. Locked level pads show no number, so the order reads oddly on desktop. Small.
8. The "Pond in Bloom!" card is see-through and can hide the frog. Small.
9. Lone last words on a line in canvas text on phones. Small.
10. The GitHub footer is drawn over a reed (check it's on a screen every player sees). Tiny.

Below the bar: a hint finishing while paused (needs H then Esc within the hint's time); level-select arrow keys don't follow the winding grid (every level still reachable); a long bare loading screen on slow mobile data; the report form's buttons in a different font and its "Send Feedback" heading (in gh-feedback: zeveck/gh-feedback#6). The frame-by-frame flash check couldn't run: this game predates the frame log.
- [x] Change (2026-12-26): "Report a bug" files reports itself through the shared report server (gamegen-feedback, signed in as the SynapticNoise Bug Reports app), with the screenshot, Speak (Chrome, Edge, Safari) and the controller in the form; gh-feedback 2026.12.26-2. Smoke-tested: the form opens in server mode and sends repo, labels, details and screenshot.
- [x] Fix (2026-12-26): the controller in use is the one with a button down or a stick moved, not just the first listed: Chrome on one of the owner's Windows computers lists a wired DualSense twice, the first a copy that never changes, so the game saw no presses (the arcade, which follows the pressed one, worked). Checked with a dead copy in slot 0 and the real one in slot 1: the old code stays on the title, the new one plays.
- [x] Change (2026-12-26): holding Create (Share, View) for a second opens "Report a bug" from anywhere; a tap still mutes, now when it's let go. How to Play says so. Checked with a pretend controller: a tap mutes, a hold opens the report and leaves the sound alone.
- [x] Change (2026-12-27): "Report a bug" runs on gamegen's own report.js (it works even if the game fails to load), with gh-feedback 2026.12.27: a title left empty comes from what was said or typed. Checked with feedback-check.cjs (a stand-in server, a controller listed twice) and by hand: a tap of Create mutes, a hold reports without muting.
- [x] Fix #2 (2026-12-27): the happy frog had a cream band across the back of its neck that no other frame has, so it flashed in and out like a small smile. `frog-celebrate-2.png` is now `frog-celebrate-1.png` with only the happy eyes changed (taken from the old picture, moved down 2 pixels); no new art. The README's gif and its bloom screenshot are remade to match. Checked animated and enlarged after level 3 and on the last screen, in a browser; art only, so no replays.
