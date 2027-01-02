# Card inventory and artwork review

Use `game/model.ts` for names and quantities, `game/engine.ts` for visibility
and `app/artwork.ts` for printed faces and backs.
The project owner supplied 46 fronts and the original two backs. The Puppy Panic rebrand updates the lettering on both backs, the animated duel back, and the desktop and mobile logos. Seven additional fronts use
original dog illustrations generated from the owner’s directions and references.
See the [copyright notice](../LICENSE) for the scope of use.

## What can appear

There are 70 registered IDs. A five-seat deal with all packs, revivals
and all nine Extra Puppies has 66 distinct deck IDs.
The two mat cards, the face-up state and a compatibility ID account for the
rest. Smaller rooms and switches change the pool. The row and column numbers
below refer to the earlier inventory.

The 70 game keys use 69 base faces. The face-up key `up` displays the same
`implode.webp` as the first draw, with an orientation marker. The three
Exploding Puppy prints are `boom.webp` (lab), `boom-house.webp` and
`boom-car.webp`. A match selects its starting scene. Repeated hazards in
a future preview cycle through the other scenes and keep them while moving
rows. These are cosmetic variants. They do not encode hidden card IDs.

Extra Puppies ranges show the contribution of each selected card before Rage tops up the combined deck. See
[Extra Puppies quantities by player count](rules.md#extra-puppies) for the
full table and how older saved rounds differ.

| Row.column | Pool or family | ID | Name | Availability or shared use |
| --- | --- | --- | --- | --- |
| 1.1 | Base / Zombie | `boom` | Exploding Puppy | Shared hazard count across Base, Imploding and Streaking |
| 1.2 | Base / Zombie | `defuse` | Defuse | Legacy regular save, including saved version 16 Rage deals |
| 1.3 | Base / Zombie | `zombie` | Zombie Defuse | Includes 1 to 2 extra copies with Rage. Uses the regular Defuse print and scene when revivals are off |
| 1.4 | Base / Zombie | `attack` | Attack (2×) |  |
| 1.5 | Base / Zombie | `haunt` | Attack of the Dead | Requires revival and 3+ players |
| 1.7 | Base / Zombie | `skip` | Skip |  |
| 2.1 | Base / Zombie | `super` | Super Skip | Base and Streaking share this ID |
| 2.2 | Base / Zombie | `nope` | Nope |  |
| 2.3 | Base / Zombie | `now` | Shuffle NOW | Only shuffle action |
| 2.4 | Base / Zombie | `favor` | Favor |  |
| 2.5 | Base / Zombie | `see` | See the Future (3×) |  |
| 2.6 | Base / Zombie | `dig` | Dig Deeper | Barking can reduce the copy count |
| 2.7 | Base / Zombie | `clone` | Clone |  |
| 3.1 | Base / Zombie | `feed` | Feed the Dead NOW | Requires revival and 3+ players |
| 3.2 | Base / Zombie | `grave` | Grave Robber | Requires revival and 3+ players |
| 3.3 | Base / Zombie | `watch` | Clairvoyance NOW |  |
| 3.4 | Base / Zombie | `dog4` | Pup-Kin |  |
| 3.5 | Base / Zombie | `dog5` | Franken Dog |  |
| 3.6 | Base / Zombie | `dog6` | Electro Dog |  |
| 3.7 | Base / Zombie | `dog7` | Vampire Dog |  |
| 4.1 | Imploding | `implode` | Imploding Puppy | The face-down state |
| 4.2 | Imploding | `up` | Imploding Puppy ↑ | Face-up state of implode, never a second copy |
| 4.3 | Imploding | `self` | Targeted Attack (2×) |  |
| 4.4 | Imploding | `alter` | Alter the Future (3×) | Count depends on Barking too |
| 4.5 | Imploding | `reverse` | Reverse |  |
| 4.6 | Imploding | `bottom` | Draw from the Bottom |  |
| 4.7 | Imploding | `feral` | Feral Dog |  |
| 5.1 | Streaking | `streak` | Streaking Puppy |  |
| 5.2 | Streaking | `see5` | See the Future (5×) |  |
| 5.3 | Streaking | `alter5` | Alter the Future (5×) |  |
| 5.4 | Streaking | `swap` | Swap Top and Bottom |  |
| 5.5 | Streaking | `garbage` | Garbage Collection |  |
| 5.6 | Streaking | `mark` | Mark | Barking can reduce the copy count |
| 5.7 | Extra Puppies | `curse` | Curse of the Dog Butt | 1 to 2 |
| 6.1 | Barking | `bark` | Barking Puppy |  |
| 6.2 | Barking | `tower` | Tower of Power |  |
| 6.3 | Barking | `personal` | Personal Attack (3×) |  |
| 6.4 | Barking | `share` | Share the Future (3×) |  |
| 6.5 | Barking | `alterNow` | Alter the Future NOW (3×) | Also supplied by Rage |
| 6.6 | Barking | `potluck` | Potluck |  |
| 6.7 | Barking | `take` | I’ll Take That | Barking in this game |
| 7.1 | Good vs Evil | `arm` | Armageddon |  |
| 7.2 | Good vs Evil | `god` | God Dog | Starts on the mat |
| 7.3 | Good vs Evil | `devil` | Devil Dog | Starts on the mat |
| 7.4 | Good vs Evil | `heck` | Raising Heck | Shares draw slots with Draw from the Bottom |
| Rage | Rage Puppies | `trap` | Booby Trap Puppy | 2 to 8 |
| Rage | Rage Puppies | `suffer` | Shared Suffering | 1 to 3 |
| Rage | Rage Puppies | `revealSteal` | Reveal & Steal | 2 to 8 |
| Rage | Rage Puppies | `badDecision` | Bad Decision | 2 to 8 |
| Extra | Extra Puppies | `reverse2` | Reverse (2×) | 1 to 2 |
| Extra | Extra Puppies | `takeOver` | I’ll Take It From Here | 1 |
| Extra | Extra Puppies | `archaeology` | Amateur Archaeology | 1 to 2 |
| Extra | Extra Puppies | `flip4` | Flip 4 | 1 to 2 |
| Extra | Extra Puppies | `hipBat` | Hip Bat | 1 to 2 |
| Extra | Extra Puppies | `plusPlus` | Plus Plus | 1 to 2 |
| Extra | Extra Puppies | `twins` | [Twins](rules.md#twins) | 0 to 3 |
| Extra | Extra Puppies | `puptomic` | Puptomic Bomb | 1 |
| Spell | Curse You! | `sightCharm` | Bottom Peek Charm | 1 |
| Spell | Curse You! | `bottomCharm` | Bottom Draw Charm | 1 |
| Spell | Curse You! | `transformCharm` | Defuse Charm | 1 |
| Spell | Curse You! | `disguiseCharm` | Steal Charm | 1 |
| Spell | Curse You! | `givingCurse` | Extra Favor Curse | 1 |
| Spell | Curse You! | `willCurse` | Last Will Curse | 1 |
| Spell | Curse You! | `excessCurse` | Play or Pay Curse | 1 |
| Spell | Curse You! | `shrinkCurse` | Shrinking Curse | 1 |
| Spell | Curse You! | `peekOne` | Peek | 2 |
| Spell | Curse You! | `pugQueen` | Fairy Pug Queen | 1 |
| Spell | Curse You! | `pugMother` | Fairy Pug Mother | 1 |
| Spell | Curse You! | `moveOne` | Move One | 1, or 2 at seven or more seats |
| Spell | Curse You! | `rotate` | Rotate | 1 |

Puptomic Bomb and Curse of the Dog Butt are opt-in cards. Puptomic Bomb uses a static puppy adaptation of the supplied mushroom cloud reference with a paw and fuse emblem. Exclude Bury, Reveal the Future (3×), Hip Cat, original Twins, Robin Hood, Battle Hamster, regular Shuffle and Creepy Peeky from future card suggestions. This leaves the current Puppy Panic variants in play.
Turning off revivals displays
the regular Defuse illustration and name for `zombie` without changing the deal.

## Web exports and visibility

The Extra Puppies switch uses `public/setup/extra-puppies.webp` only in the lobby. This cover has no game key and stays outside the 73 fronts, two backs and card guide.

The 500 × 700 WebP prints use the reviewed Puppy Panic artwork. Match the
corner emblem, title and frame in each still, animation and opening preview.
Shuffle, Clairvoyance, Feed the Dead and Alter the Future NOW use a white
paw on a pink collar tag. See the Future shows either 3× or 5×.
Keep all 73 fronts and both backs in the hash list.
Twins uses the original conjoined-puppy scene with a matching pair of puppies
in the corner emblem. Hidden Twins use the regular blue back.
The guide and game use the same prints. Small hand and discard cards add a
readable caption. The image retry and offline recovery paths remain shared.

`public/backs/deck.webp` covers the hidden draw pile, cursed hands and hidden
steal slots. `public/backs/duel.webp` is the identical flame back for both
mat cards and both blind duel options. A steal picker identifies God Dog
only when supplied by the server. A public mark shows its face and label.
The player's own visible hand, authorized future prompts, public face-up draw cards and the Archaeology picker use fronts.

## Card animation

Rage Puppies has four unique cards with five static prints. It also uses existing faces for [shared cards and extra saves](rules.md#rage-puppies). Shared Suffering uses the family portrait or the party puppy, chosen once per match for all players. Both are visible in the deck guide. Booby Trap Puppy, Bad Decision, Shared Suffering and the Rage holder badge (`public/rage-puppy.webp`) use puppy adaptations of the supplied references. Reveal & Steal adapts the supplied heist scene with a masked puppy. These prints carry a single emblem and title. Card help contains the rules. The holder badge is separate from the deck. Its updated illustration adapts the gray puppy to the avatar style using OpenAI image generation, with a larger face and a cream outline for the 28 px badge.

The game sets the top titles of the five Rage prints, Reverse Attack and six renamed Curse You! spells with Bebas Neue Regular outlines in `app/print-titles.svg`. Each row covers the same title area on a 500 × 700 print, above both the still and motion layers. The bottom captions use the usual game font. See `public/licenses/BebasNeue-OFL.txt`.

The 53 face animations and the shared duel back in `app/motion/` use silent
H.264 at 320 × 448 and 30 fps with metadata before the video data.
Run `node scripts/compact-motion.mjs` with FFmpeg and ffprobe after changing
a movie. This updates the 250 × 350 versions in `app/compact/` at the same
frame rate. A new player uses one of these when both dimensions fit
at the current pixel density. Hand thumbnails at 2.5× density or higher
can use them up to 275 × 386 device pixels, including layout rounding.
Larger previews keep the full movie. Resizing and dragging keep the same player.
The full-size movie remains available if the smaller file fails to load.
The regular back uses a diagonal CSS reflection. The setup-only Extra
Puppies cover animates the two stars beside the mask.

`app/card-motion.ts` selects a scene from the print that the viewer can see.
Every visible card can play, including partially visible cards during
scrolling, cards visible around prompts, the prompt itself, badges, lobby switches
and history rows. Dragging lifts the original face without cloning the
video. Scrolling a ready card out of view pauses it on its sharp frame.
Quick reversals resume the same video without a small preview or a new
download. On mobile WebKit, 2.5 seconds after the last batch of pauses,
offscreen players release their video elements and retain their positions.
At most 16 paused players stay mounted, and only while
the total stays within 24. Visible cards always play, even above 24.
Older cards keep their place in the clip. Removing a card releases its
player, and hiding the tab or disabling motion releases every player.
Active players check for a first paint and frame progress every four seconds.
A stalled player retries once with a fresh decoder and the original clip.
If recovery fails the static print remains usable. Paused players skip checks.
Fully covered prints behind opaque paper dialogs pause the same way as
offscreen prints. Translucent decisions and reaction trays do not hide them.
The lobby glow, setup stars and waiting text rest together between passes.

When a clip starts or recovers in Chromium, the renderer checks how many
video players are mounted, including paused ones. With multiple players
and frame callbacks available, it tries to draw that clip on a canvas.
The video still controls playback. The canvas moves with the card and
matches its displayed pixel size up to the source resolution. If drawing
fails or the canvas loses its context, the renderer shows the native video.

To evaluate whether the canvas is still needed, compare table frame times
with and without it while dragging a card past several animated cards.
Use the same hand, browser and display settings for both runs.

For a new public discard, the previous face keeps playing while the
incoming movie decodes. Once the movie advances, the actual card moves
from the player to the pile with that same video. The move uses only
transform and opacity. The compact preview never covers the pile.
After 450 ms without a frame the move proceeds with the print, so slow
or blocked media cannot hide the card. Game actions never wait for video.

When consecutive discards show the same artwork, the top card keeps
playing from its current frame. Each play still has its own flight and
history entry. When a curse hides or restores a hand, only the matching
public discard can keep its player through the board reset. This stays
scoped to the same viewer and match. A different print, such as See the Future 5× after 3×,
starts its own scene.

Each loop runs through its last moving frame. For the silent, single-chunk
exports, `app/clip-loop.ts` builds a local MP4 index for 16 passes over
the repeating frames. Duplicate prints share the index and video
bytes. Long-lived cards start a replacement player on the same URL just
before the browser would rewind. The original keeps playing until its
replacement advances. Staggering this across passes 12 through 15 spreads
the work across the hand. The native loop stays available if the handoff
fails. An unsupported index falls back to the original clip.

Only Hip Bat has a one-time entrance. The bat flies in once and stays attached
from the repeat point at 4.6 seconds. The first chunk contains the whole scene.
Each later chunk starts at the second keyframe. All other scenes repeat from
the beginning, including the toast popping out in Attack of the Dead.
After replacing a scene, run `node scripts/motion-starts.mjs` to refresh
its matching opening frames.

Room rejoin starts immediately. The service worker update check and optional
art warm-up wait for page load. The client fetches a common set of opening
frames for all 54 scenes and one small preview for resuming Hip Bat after
its entrance. Only needed previews are decoded. The common set
contains no deal information. A newly displayed print can
show up to 400 ms of its scene immediately while the full movie loads.
Small secondary flights use just this opening. The full movie starts at the elapsed
time in the opening. The preview stays until the browser has a decoded
frame ready for display. Both blind positions always use the same duel art.
The normal print remains available if media is unavailable, still loading
on a cold connection or playback is blocked.

In Home Settings, Visual Effects is the synced master switch. Each guest’s
browser remembers three independent choices.

- **Animated Artwork** plays scenes inside cards.
- **Card Movement** animates dealing, draws, steals, hand sorting, the deck
  reflection, shuffling, flips and other changes to the pile.
- **Interface Animations** covers menus, counters, buttons, Defuse rings,
  the Puptomic Bomb impact ring and victory celebrations.

The first two start off and inherit any saved Card Animation choice.
Interface Animations starts on and keeps the previous UI setting. Turning off
Visual Effects or requesting reduced motion suppresses all three without
changing the saved choices. Turn indicators and countdowns remain visible.

To replace a scene, keep the print's filename stem and use MP4 fast start.
For a one-time entrance, encode exactly two closed keyframes, at zero and
the time in `loopStarts` in `app/clip-loop.ts`. Run
`node scripts/motion-starts.mjs` with FFmpeg installed and check the
size budget in `tests/artwork.mjs`. Check first paint, simultaneous
playback, inspection, drag, scroll, reduced motion and both duel
positions on mobile and desktop. Home should load no animation files.

## Sources and permissions

The 13 [Curse You!](rules.md#curse-you) cards use 14 stills with new corner symbols and Bebas Neue lettering. All 14 prints adapt the owner’s supplied photos and screenshots with OpenAI image generation. Move One uses the castle scene. The guide shows both Peek illustrations. Each match uses one for all copies so the artwork cannot identify an individual card. The font license is in [BebasNeue-OFL.txt](../public/licenses/BebasNeue-OFL.txt).

The owner selected the third Puppy Panic art review for this deck. The new
puppy emblems were generated for this game and the NOW tag was drawn for
these prints. Dig Deeper retains its original scene with the new digging
emblem. Twins, Plus Plus and Tower of Power keep their original scenes and
timing with new corner emblems. Reverse 2× uses a new laser puppy print and matching silent loop. I’ll Take It From Here and Flip 4
keep their original prints, videos and opening previews. The preview generator
uses the original encoding settings for these two cards.

The phone logo in `public/puppies-small.webp` is a 544-pixel copy of `public/puppies.webp`. The original title and avatar art first appeared in `4b617c3`. The project owner confirmed permission to publish the artwork in this game. That confirmation does not establish redistribution rights for other projects. The Zombie Defuse illustration shares elements of its composition with the reference card. Verify permissions for any reuse with the relevant rights holders.

The [font licenses](../public/fonts/) cover Lilita and Nunito. The [Lucide notice](../public/licenses/lucide.txt) covers the icons. Most effects in `app/table-sounds.mp3` and `app/menu-sounds.mp3` were generated with OpenAI Sound and edited for this game. The dev version uses a 1.74-second cut at 1:10.115 from [Atserc’s animation](https://www.youtube.com/watch?v=00zT--4tP5Y&t=70s) for Imploding Puppy in both recordings. Confirm permission before publishing that sample. Curse You! uses its own 600 ms spell sound from OpenAI Sound. Disabling the expansion plays it at 40% gain with unchanged pitch. Curse of the Dog Butt keeps its separate effect. The menu recording includes breed-inspired dog sounds, the Rage Puppies switch growl and shorter edits of matching card effects. Keep the clip times in `app/sounds.ts` in sync with both recordings. The original interface and fallback tones come from `app/audio.ts`.

## Checking a change

Run `node --test tests/artwork.mjs tests/board-ui.mjs tests/profile-ui.mjs`. The tests check filenames, dimensions, image hashes, card visibility, contrast and logo placement. When replacing an image, record its source and permissions, then update the corresponding entry in [the checksum list](../tests/card-art.sha256).
