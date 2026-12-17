# Crownfall

A street-style chess roguelike. Capture pieces to score Material × Brilliance, checkmate Champions, and build your army with Relics, Grandmaster cards and special powers.

Play it: https://erndae.github.io/Crownfall/



## Campaign illustration continuity

Use animal faces for visible characters, including figures on cards, coins, and statues. Every player-facing view of the Crownrunner uses an opaque mask or closed helmet. Use the equipped outfit and satchel for story scenes, and hang only the crowns the player has earned by that beat of the story.

## v158 — beta designs in main

Crown-shaped initiative die marks, animal ruler portraits (fox, lion, owl, raven and stag), distinct Campaign opponent identities with beta dialogue, customizable piece designs, and Crown City's weathered stone board and illustrated background. Main Campaign/Gauntlet save namespaces, combat rules, initiative results and the twelve-track soundtrack remain in place. The Journey travel system stays in beta.

Run `node validate-main-design.mjs` and `node validate-character.mjs` for opponent identities, dialogue, syntax and player-only customization checks.

## v160 — carved pieces and clearer dock encounters

Knights capture normally in every mode, including older saves. The retired capture restriction and its instructions are removed. Dockmaster Dee’s new battles have visible marked crate traps: landing on one costs up to $2, clears it once, and leaves the piece intact. The Crown City story message now explains the challenge to Vex. The Sculpted collection uses carved chess silhouettes, gold and plum shading, and layered bases; the Crown City victory screen shows the complete crown artwork without the pink striped frame.

Run `node validate-gameplay-v160.mjs` for legacy-rule compatibility, Knight captures, crate placement, one-time effects and saved trap state.

## v161 — approved Comic ink pieces

The default piece collection now uses the approved Comic ink style: classic chess shapes, thick dark contours, flat gold and purple colors, sharp cel shadows and graphic highlights. Existing Sculpted selections pick up the new rendering automatically. Army colors, sizes, alternate silhouettes, King details and player-only customization remain available.

## v162 — restore the readable original pieces

The original flat piece silhouettes, rounded bases, bold team outlines and initiative light/dark colors are restored. Existing Sculpted/Comic ink profiles move back to Original while retaining names, colors, sizes and other cosmetic choices. Alternate sets remain available for an explicit later selection. Store scroll retention, music, dialogue, capture-rule removal and dock crates remain intact.

## v163 — clearer decisions and distinct encounters

- The battle goal bar states checkmate or the score target, switches to the correct final-phase objective, and explains winning-capture survival when tapped.
- Move confirmation is on by default: choose a destination to inspect estimated points, current attacks and crate/tax costs; press Move or tap the destination again to commit. Disable confirmation from the goal panel for quick moves. Previews and Cancel never spend a move or change the board.
- All 80 circuit encounter profiles now use the formations and styles named by their tactical plans. Opening cards and encounter details explain the formation actually accepted by the opening-safety checks.
- Training shows Material, Brilliance and base capture scores before/after, with purchase feedback. Sold offers become compact receipts; scrolling anchors to a visible item while the store refreshes.
- Harbor Stages 2–4 can have marked, one-use crates. Player entry costs up to $2; enemy entry recovers $2 for the player. The briefing explains both outcomes and no piece disappears.
- First training costs $8; the Lv.1–6 price sequence is $8/$14/$24/$36/$52. Savings pay $1 per $5 held, capped at $5 ($6 in Midnight Market). This brings the cap into line with its advertised ability and reduces cash snowballing. See BALANCE-AUDIT.md for the 255-scenario arithmetic audit and its limits.
- Defeat panels explain the outcome and focus the replay on the last relevant exchange, while preserving life-loss/checkpoint retries. Crown Match uses the same review; the Gauntlet ending includes a final-position review.

Validation: `node validate-gameplay-polish.mjs`, `node audit-balance.mjs`, and the existing `validate-main-design.mjs`, `validate-character.mjs` and `validate-gameplay-v160.mjs` scripts. UI integration uses `validate-polish-integration.mjs`; install `happy-dom` as a development-only dependency to run it. Its deterministic positions exercise real legality, scoring and UI handlers while animation, sound and the enemy reply are stubbed. It also checks 10 real cross-land opening deployments.

## v164 — compact move confirmation

A tentative move now appears directly on the board. The existing info row provides a compact cancel (✕) and confirm (✓) pair with 44px touch targets. Only the confirm button commits the move; repeated destination taps keep it pending. Cancel restores the original position without changing points, money or move counts. The row stays at its measured idle height, keeps labels on one line, and does not reduce or shift the board. Confirmation remains optional in the goal panel.

Validation includes real-handler checks for tentative rendering, explicit confirmation, cancellation, stale positions and the quick-move preference.

Browser layout checks at 320×568, 390×844, 430×932 and 768×1024 verify unchanged board dimensions and position, no horizontal overflow, and fully visible 44px confirm/cancel buttons.

## v165 — stable piece information and bottom controls

Idle, player-piece, enemy-piece, King and confirmation views now share a fixed 58px info row. Names, scoring and enhancement badges fit within three compact lines, and the Command button remains fully visible. Selection no longer takes space from the board. Bottom actions retain their height, with room for their shadows above the screen edge.

Browser checks cover every piece type on both sides, with and without multiple enhancements, at 320×568, 390×844, 430×932 and 768×1024. They verify unchanged board dimensions/position, vertically contained piece details, bottom controls and working confirm/cancel.

## v166 — environments for every Campaign land

Iron Kingdom battles now stand against the torchlit fortress, Olympian Court against its temples and waterfalls, Shattered Realm against its floating ruins, and Fallen Throne against its ruined citadel. Each uses its own existing land illustration beneath a light readability shade. The old flat circuit scenery is hidden during these battles; Crown City retains its illustrated street environment. Fixed background layers preserve board dimensions, selection controls and bottom actions. All five environment images remain available in the offline cache.

## v167 — optional move confirmation in the pause menu

Confirm Move is now an accessible On/Off switch in the Campaign, Gauntlet and Crown Match pause menus. It defaults to Off unless the player has explicitly enabled it, and remembers their choice on this device. Turning it off cancels any tentative move without spending a turn. The objective panel focuses on battle rules.


## v170 — reliable return from fights

Returning to title clears old fight dialogs, replay controls/timers, input-swallow state, and battle presentation. Delayed board messages and reward panels are scoped to their originating battle view so they cannot cover a later menu or fight. Save-and-title waits for an active move to finish, while allowing paused initiative and interrupted replies to remain saved for Continue. The shop also clears board replay state. Saved board, rewards and campaign progression retain the same schema.

Validation: `node validate-menu-transitions.mjs` (requires happy-dom, or set `CROWNFALL_DOM_MODULE`). Covers blocked title from nested enemy-recovery/pause dialogs, active-move exit, pending initiative exit, leftover overlays, delayed speech, replay cleanup, repeated defeat exits, Campaign rewards/shop and stale Gauntlet rewards. Existing polish integration, design, character, gameplay and splash checks pass. Browser check covers Campaign setup, defeat, return to title and opening Records afterward. Exact mobile viewport testing was unavailable in this environment.


## v177 — targets keep pace with the army

Campaign score targets were falling behind by the end of Crown City. Four changes, all in the target formula:

- Training is read from the two best-trained piece types (never less than the old five-type average), so an army that trains only Rooks and Knights no longer counts as 40% built.
- From Circuit 3 each Stage adds a further 3%, so Harbor and Midnight climb about 6% per Stage instead of 3%. The Ruler's floor follows.
- Scoring Relics and powers raise the target: multiplier Relic +10%, Brilliance Relic +5%, Material Relic +3% (at most +40%); Crystal +4%, Iron / Royal / Sharpened +2%, Blazing / Ascendant +1% per piece (at most +20%). Money, move, swap and defensive Relics and powers add nothing.
- A move-limited boss never asks for less than 60% of the same Stage's Warm-up Game, and never more than the army can score inside the limit.

A new army's first circuit is unchanged. A fight already shown keeps its saved target. Scoring, prices, Training, Relics, the Gauntlet and Crown Match are untouched; the save format is the same. These numbers come from simulation, not a measured playtest.

Validation: `node validate-v177.cjs` and `node audit-balance.mjs`.


## v178 — every opponent has a voice

The 60 named Campaign opponents used 13 shared lines chosen by formation, so a Crown City street player could open with a cavalry line. Each one now opens and concedes with a line of their own, and capture, hurt, check and win reactions follow the Land (Crown City, Iron Kingdom, Olympian Court, Shattered Realm, Fallen Throne). The formation lines remain as the fallback. Circuit bosses, Rulers, the Gauntlet and Crown Match keep their existing dialogue. Presentation only: no rule, target or save reads these lines.

Validation: `node validate-v178.mjs`.


## v179 — lighter install and repo cleanup

The offline cache no longer downloads `legacy.html` or the five portraits only that page uses (about 2.1 MB less on first install); they still load normally online. Five files nothing referenced are removed: `icon-192.png`, `icon-512.png`, `favicon-32.png`, `apple-touch-icon.png` (byte-for-byte copies of the `cf-` icons) and `icon.svg`. No gameplay, save or art change. `legacy.html` and the root music and portraits it uses are kept.

Earlier builds not listed above: v172 step-by-step capture combos; v173 capture bonus previews and run records; v174 campaign continuation between circuits; v175 stores stay available across transitions; v176 scoring defense and late-campaign guard encounters (v171's Downtown Blitz encounters were reverted).


## v180 — Legacy Campaign retired

`legacy.html` (the original 245-battle game, v150) and the title-screen link to it are removed, along with the files only it used: seven root music tracks and six old portraits. The repository drops from about 33 MB to about 20 MB. The current Campaign, the Gauntlet, Crown Match, the twelve-track soundtrack in `soundtrack/` and all current saves are unchanged. Old Legacy saves stay on the device but are no longer playable.


## v181 — the ending carries into the next campaign

When the Crown of Crowns is claimed, the winning King's name and soldiers' names are remembered on the device. In a later campaign, the Crownless King speaks of them, and tapping his pieces shows those names ("Ike · Enemy Rook", "Enemy King · once <name>"). Each enemy piece keeps the name it is first given through captures, promotions and reloads.

Presentation only: his army, rules, AI, targets and the save format are unchanged. Nothing appears until an ending has been earned on the device, and never in the campaign that earned it, so the twist cannot be revealed early. Names are reduced to letters, digits, spaces and simple punctuation. The record is local and is not part of cloud saves.

Validation: `node validate-v181.cjs`.


## v182 — poster title screen

The title screen opens on the painted city with a larger logo and the game's motto, "Everybody wants a crown." The panel is clear behind them and fades in below. Campaign is one large crimson button (Continue Campaign when a save exists, with New Campaign beneath it); the Campaign heading remains for screen readers. Journey, Achievements, How to play and Customize share a 2 × 2 grid, and the Gauntlet card is more compact. Title screen only: no rule, save or other screen changes. Checked at 320, 390 × 664 and 390 × 844 with no horizontal overflow.


## v183 — title screen fixes for every Land

v182 was only correct while the current Land was Crown City. In the other four Lands the motto took the Land's wide display font and was cut off, and the Land's own backdrop replaced the city. The title now paints the city on its own fixed layer in every Land (also more reliable on iOS than a fixed body background), the motto keeps the condensed face, and small phones get tighter secondary buttons. Checked in all five Lands at 390 px and in the Fallen Throne at 320 and 430 px.


## v184 — one message at a time, and readable small print

- The first fight no longer stacks messages. The opponent card shows alone; the tutorial card and the formation tip each wait for the card, the initiative roll and each other. Measured on a new campaign: overlapping messages went from 7–9 half-second ticks to 0.
- Battle and menu labels that were 8 to 9.5px are now 10px: board coordinates, Material and Brilliance captions, Score, card and Relic captions, and (in Crown City's condensed face) the Swaps / Tactic / Cash captions and the opponent role tag. The en passant tag is 9px. Each label keeps its original line box.
- Left alone on purpose: the opponent's rule chips (a long chip wraps at 10px) and the stat captions in the four Lands that use the wide display face (they wrap at 10px and are already legible).

Layout was compared before and after with identical seeded battles in all five Lands at 390×844, 390×664 and 320×568: 15 scenarios, 0 position or size differences in the HUD, board, info row or action row.


## v185 — cover tokens you can read, and wagers that change

- **Tokens.** On the stage and store screens a token now carries only its symbol; its name sits underneath on up to two lines, so "Tower Block" and "Switch-Up" are no longer cut off or squeezed inside the shape. The value tag moves to the top right. Every Land's token shape gets the same layout; fights keep the compact symbol-only row. (v184 had made this worse by enlarging the name inside the token; that rule is removed.)
- **Wagers.** A wager used to offer the Blitzer or the Strategist every time. It now draws one tempo Challenge (Blitzer, Hustler or the new One-Two: 2 captures in a row) and one steady Challenge (Strategist, or the new King's Hand: capture with your King, or Front Line: 2 captures with Pawns). Nine pairings, never the same pair twice running; the pair is saved with the pending event. Front Line needs at least 2 Pawns; the Gauntlet never gets a move-limited one. The three new Challenges are wager-only: they are never sold, gifted or dealt as cards, and completing one also gives +1 Tactic.

Battle layout re-checked in all five Lands at three sizes (15 scenarios, 0 differences). Validation: `node validate-v185.cjs`.


## v186 — arrival banner you can read

The Circuit arrival banner sat on a 62% scrim, so its lines collided with the stage screen behind it. The screen behind is now fully covered (and blurred where the browser supports it), the text block has more room, and the Circuit's skyline sits under the text instead of behind it. The new-recruit introduction, which used the same scrim, is darkened the same way. Checked in all five Lands at 390×844, 390×664 and 320×568: text and artwork never overlap and always fit the screen. No timing, rule or save change.


## v187 — a shorter stage screen and small polish

- **Stage screen.** The opponent card is a full-width two-column ticket (who, on the left; the score to beat and the reward, on the right) instead of a tall centred stack. The progress caption that repeated the header is hidden (it stays in the group's accessible name). Store and Training share one row; their longer descriptions stay as accessible labels. The page is about 185px shorter at 390px wide, so Store, Training and the piece levels sit on the first screen. "Tap for rules" is now "Rules"; the whole card still opens the rules.
- **Journey.** An unearned World Crown is a compact row with a crown mark in the Land's colour instead of a large blank box. The crown's own artwork stays hidden until it is earned.
- **Small phones.** On "Meet your army" quotes are no longer cut off and the personality line stays on one line; a rule chip wider than the opponent panel ends in an ellipsis instead of being cut mid-letter.

Checked: stage screen in all five Lands, Stage and Ruler variants, at 390x844, 390x664 and 320x568 (24 scenarios, no clipped text, no sideways overflow, card aligned with the buttons); battle layout unchanged (15 scenarios, 0 differences).


## v188 — iPhone home-screen app: content starts below the status-bar blur

In the installed (home-screen) app, iOS dims and blurs a band under the status bar on top of the page. It reaches below the notch's safe area, so the top of every screen sat inside it; in a fight that was the opponent panel and the Swaps / Tactic / Cash tiles. In the installed app on iOS only (`display-mode: standalone` and an iOS-only `@supports` test), the page now starts 44px lower, top messages and dialogs move with it, and the page height is `100dvh` so the room is taken from the unused strip at the bottom of the screen rather than from the board. Browsers and other devices are unchanged.

This effect is drawn by iOS, not by the page, so it could not be reproduced in a desktop browser. The layout was checked by forcing the rule on with a simulated 59px notch at 393x852, 402x874 and 375x667: the action row stays in place and nothing scrolls. The 44px figure is an estimate from a device screenshot and may need one adjustment.


## v189 — a lighter page and an update notice

- **Lighter page.** `index.html` drops from 1.69 MB to 1.23 MB. Eight CSS rules carried nine embedded board textures (surfaces: asphalt, timber, marble, crystal; frames: paint, ironwood, marble, rift) for `data-bsurface` and `data-bframe` values that no Land theme sets any more, so they were downloaded on every load and never drawn. The rules are removed. The board was compared pixel for pixel before and after in all five Lands and both Ruler fights: identical.
- **Update notice.** After an update the title screen says "Updated to vN" once. The last build seen is remembered on the device; a first visit says nothing, so the first notice appears with the update after this one.
- **Tests.** `validate-v168.mjs` is a one-time comparison that needs a v167 copy of `index.html`; without `CROWNFALL_BASELINE` it now reports SKIP instead of failing.

Not done: vibration on captures. Browsers on iPhone do not support it, so it would only reach Android players.

## v190 — the true ending, and an army that starts to notice

- **A second ending.** A Bearer who has already seen the ending is asked at the throne: *Take the crown* or *Break the crown*. Taking it plays the ending as before. Breaking it plays a new one: the crown shatters, the Crownless King remembers the name he had, the armies lay down their arms, and Crown City wakes to someone setting up a board just to play. The first time through there is no choice, so the original twist lands first. The question survives a refresh, and so does the new ending.
- **Who the King was.** Each claim of the throne now also keeps the king it replaced, so the true ending can name him. Breaking the crown clears the remembered army: nobody is left standing on the throne's side.
- **Soldiers notice.** After each World Crown, the longest-serving named soldier says one line about what feels wrong, in a bold, wary or warm voice that follows their personality. Twelve lines, hints only.
- **Fix: the remembered army (v181) never recorded in real play.** It was saved after the run had already been cleared, so the final fight in a later campaign never named anyone. It is now saved at the moment of victory. Campaigns finished before this update were not recorded.
- Short phones: the crown art steps back when the Crowns and the soldier speak, so the words fit.

## v191 — a face for every opponent

- **60 faces.** Each named Campaign opponent now has their own face in the battle speech bubble, the win and loss quotes, and the intro card before the fight. They are animal people like the Rulers: Crown City wears caps, beanies and hoods; the Iron Kingdom helms and coifs; Olympus laurels and crests; the Shattered Realm witch hats and circlets. Everyone in the Fallen Throne is ashen with hollow red eyes.
- No land uses its own Ruler's species, and no two opponents share a face.
- The faces are drawn in code from a small kit of parts inside `campaign-opponents.js`, so there are no new image downloads. Rulers keep their painted portraits; Circuit Bosses and Crown Match opponents keep the chess-piece badge for now.

## v192 — faces for the Circuit Bosses and everyone else

- **Circuit Bosses.** All 20 (Rush Hour Rex, Heracles, Goblin King Grubnik, The Hollow Crown and the rest) have their own face, with a gold ring so a boss reads as a boss.
- **The Ruler's Road and Crown Match.** The 27 remaining rule-named opponents (Big Boss Mack, The High King, Kronos, The Dragon Hoarder, The Fallen Grandmaster and the rest) have faces too. Every named opponent in the game is now drawn; only the five Rulers keep their painted portraits. 107 faces, no two alike.
- New parts for them: a lion and its mane, and a whole gold crown for the kings.

## v193 — the opponent's face on the stage ticket

- The "Up next" ticket on the stage screen now shows the opponent's face beside their name, with the gold ring for Circuit Bosses. Rulers are unchanged.
- The ticket is the same height in most cases and up to 34px taller where a long name now wraps beside the face. The face is smaller on 320px-wide phones.

## v194 — the Land's picture is visible again

- Behind the stage and store screens, each Land's picture was drawn at 13% under a heavy shade and read as nearly black. It now shows clearly at the top of the screen and fades into the dark behind the cards, in the Iron Kingdom, the Olympian Court, the Shattered Realm and the Fallen Throne, on every stage. Crown City has its own backdrop and is unchanged.

## v195 — Green Lights, the Downtown Blitz encounter

- Downtown fights that have a move limit now mark two green lights on the board, three at the Circuit Boss, in every Land.
- Move one of your pieces onto a light and you get 1 move back on the Blitz clock. If an enemy piece lands there first, you lose 1 move instead, but never your last one. Each light works once and no piece is removed.
- Lights sit on open squares of the fifth and sixth ranks, spread across the board, never where a first pawn move reaches.
- The opponent's intro, the stage ticket, the move preview and the fight rules all explain them. Lights are saved with the battle; fights saved before this update have none.

## v196 — Crown Command retired

- **Crown Command is gone.** It went unused: almost every ability only reached pieces beside the King, and it never recharged. The Command button, the ability choice after each World Crown and its tutorial are removed.
- **World Crowns now start your fights with Tactics ready:** 1 Tactic from your first World Crown, 2 from your third. Nothing to tap or choose. Crown City and Crown Match are unchanged.
- The land-conquered screen and the King's panel say what your Crowns give you. The guide has a short "World Crowns" section in place of the two Command sections.
- Campaigns that had already chosen abilities, and fights saved mid-battle with Command charges, load normally; the charges are simply no longer offered. The ability code is still in the file, switched off, and can be deleted in a later cleanup.
- Fix (since v190): on phones shorter than about 840px the land-conquered screen could push "See my crowns" off the bottom once the soldier's line was added. The crown art now steps back when the buttons arrive.

## v197 — the road between Lands

- **A short story between Lands.** The first time you reach a newly opened Land, a passage tells how you got there: four lines over the Land you are leaving, which fades into the one ahead, then "Enter The Iron Kingdom". The Crowns pull you on like a compass, each road further in. Hints only.
- Four passages: Crown City to the Iron Kingdom, on to the Olympian Court, to the Shattered Realm, and the climb to the Fallen Throne.
- Shown once per campaign, however you arrive (the Continue button, the Lands screen or reopening the game). Tap moves to the next line. A Land you are already playing is not re-introduced. Reduced motion shows all four lines at once.

## v198 — the story inside each Land

- **A story beat after every circuit.** The circuit-cleared screen now adds one or two sentences each time you conquer a circuit for the first time. They follow how many of the Land's circuits are yours (you can win them in any order) and build toward its Ruler, who arrives on the fourth: Vex's black car at the curb, Aldric seated with his sword, Athena waiting on your move, Morwen walking beside you. The Fallen Throne's beats hint and never name what sits there.
- Twenty beats, four per Land. Replaying a cleared circuit, or a Land you already hold, shows none.
- On short phones the art shrinks and the reminder line steps aside so the button stays on screen.

## v199 — Board key: reminders for the marks on the board

- **Tap a mark.** Tapping an empty marked square (a green light, a crate trap, your own hidden trap) shows what it does. Moving onto it still works the same: select a piece first and it is a move.
- **Board key button.** When a fight has marks, the info bar under the board reads "Tap a piece or a mark to see what it does" and shows a **Board key** button listing every mark in that fight with its picture, how many are left and what it does: green lights, crate traps, marked defenders, your trap and Armor.
- **Marked and Armored enemies.** Tapping one now says so in the info bar.
- Fights with no marks look exactly as before. Rules are unchanged.

## v200 — every circuit has its own encounter

- **Rooftop Kings: Vantage points.** From stage 2, two squares are marked on your side of the board, three at the Circuit Boss. Only your **King** can claim one: step onto it for +1 Tactic (+1 swap when your Tactics are full). If an enemy piece lands there first, you lose 1 swap. Each works once; your other pieces can stand there without using it.
- **Midnight Market: Bounty.** From stage 2, the most valuable enemy piece wears a **$** tag. Capture it for +$3 (+$4 at the Circuit Boss). Every time it captures one of your pieces, you lose $1.
- Both appear in every Land, are explained in the opponent’s intro, on the stage ticket, in the move preview and the fight rules, and are listed in the Board key during the fight. Both are saved with the battle.
- With Downtown's Green Lights and Harbor's Crate traps, all four circuits now have something on the board.

## v201 — two display fixes

- **Store screens (iPhone home-screen app):** the store header left an empty dark band above its Back button, because it added the status-bar space a second time. It showed up once the Land's picture became visible in v194. The header now sits right under the status area and stays there when the store scrolls.
- **Card names under the board:** a long name such as "Zeus's Thunderbolt" was cut off at both ends. Names now wrap to two lines and shrink until they fit their button, in every Land's lettering. Button size is unchanged.

## v202 — two more display fixes

- **Store:** a long restock label ("Conjure new wares · $5" in the Shattered Realm) ran out of its button into Next round and lost its price. It now wraps to two lines.
- **World Crown and victory screens (iPhone home-screen app):** these started inside the status area, so the top line ("World Crown acquired") read blurred. They now start below it, and the crown art steps back a little more when the buttons arrive so both stay on screen.

## v203 — money stays tight in the later Lands

- **Prices rise with each Land.** Everything in the store (training, forging, restocks, recruits, cards, tiles, extra lives) costs 30% more per Land after Crown City: ×1.3 in the Iron Kingdom, ×1.6 in the Olympian Court, ×1.9 in the Shattered Realm, ×2.2 in the Fallen Throne. The store header shows the rise ("prices +60%"). Crown City is unchanged.
- **Smaller savings bonus after Crown City:** capped at $3 instead of $5 (Midnight Market keeps its +$1, so $4).
- Why: income was steady (about $20 a fight) while prices never rose and upgrades ran out, so by the third Land there was nothing left to buy. By a rough estimate from the price tables, a campaign's money used to cover every upgrade early in the third Land; now it takes until about the end of the fourth.
- Score targets follow your army's real upgrades, so they ease if you buy less. Sell values, the Gauntlet and Crown Match are unchanged. Money already saved is kept.

## v204 — the enemy goes for the marks

- The enemy now wants green lights, vantage points and (from v205) the Ruler's banner: a safe one is worth about two Pawns to it, and it leans toward squares it can reach one from. Before, it only took them by accident, so the "you lose a move / a swap" side rarely happened.
- It steps around crate traps, which pay you when it lands on them.
- The pull is smaller than a Knight's value, so it will not throw a piece away for a mark.

## v205 — the Royal Banner in Ruler fights

- Every fight against a Ruler (all five) now has one marked square in the middle of the board: the Royal Banner. The first piece to land on it raises it; Pawns cannot.
- Yours: +1 Tactic (+1 swap when your Tactics are full) and that piece gains 1 Armor. Theirs: you lose 1 Tactic, or 1 swap if you have none.
- It is placed where no officer or King on either side can reach it with a first move, so it is a fair race, and from v204 the Ruler's army races for it.
- Explained by a first-time hint, the move preview, the fight rules and the Board key.

## v206 — the Royal Treasury

- **Something for the money left at the end.** When you win the Fallen Throne, your whole purse is banked into the Royal Treasury, once per campaign. The total is kept across campaigns and earns a rank: Coin Counter ($50), Paymaster ($150), Merchant Prince ($300), Golden Hand ($600), Keeper of the Mint ($1,000).
- It is a record only. It buys nothing and changes no fight.
- You are told once on the title screen after the ending, and the total and rank are on the Journey screen from then on.

## v207 — a fair race for the green lights

- Now that the enemy goes for board marks, green lights are placed on middle squares that no piece on either side, Pawns included, can reach with its first move. Before, the enemy's Pawns could step onto them at once. If an opening leaves too few such squares, the earlier placement fills in.

## v208 — the ending, clearer and better told

- **Pictures:** the Crown of Crowns fills the screen instead of a small strip; the figure and the Crownless King are about a third larger and no longer dimmed; Crown City at the end is much brighter; story text is slightly larger. The figure now carries your own King mark, so it reads as you.
- **Story:** the ending now says what is happening. The Crownless King steps aside and tells you he climbed these steps too. As you lift the crown, each change is told: your soldiers (by name) call after you, you do not turn around, the crown takes your name and then your face. After "Long live the Crownless King" it says it plainly: the throne has its king again, and it is you. The last scene adds that the new Crownrunner is coming for your throne.
- A closing line hints that the crown can also be broken, for anyone who has not yet seen the other ending.
- The other ending's words are unchanged; it shares the clearer crown and city pictures. About 30 seconds longer; taps still move it on.

## v209 — purse limit and a campaign high score

- **Purse limit $300.** In a Campaign you can carry at most $300. Anything you earn above it goes to your **Hoard**: it can't be spent, but it counts at the end. The store shows your Hoard under your money. The first time your purse fills, a note explains it.
- **Campaign score.** When you win the Fallen Throne, your Hoard plus your purse is the campaign's score. It is banked into the Royal Treasury and kept as your **Best campaign**, shown on the title screen and the Journey screen, with "New best campaign!" when you beat it.
- Treasury ranks are raised to match: Coin Counter $250, Paymaster $1,000, Merchant Prince $2,500, Golden Hand $5,000, Keeper of the Mint $10,000.
- The Gauntlet and Crown Match have no limit. A campaign already over $300 moves the extra into its Hoard the next time it saves.

## v210 — your name, and New Game+

- **Your name.** A new campaign starts by asking "What do they call you?" (2–16 letters; continuing a campaign without a name asks once too). The name is used in the story: the first opponent of a campaign asks it, Vex, Aldric, Athena, Morwen and the Crownless King call you by it, Crown City paints it on its walls on the road out, your starting army introduces you as King, and the ending speaks it ("The crown takes Ernesto first…", "They are coming for your throne, Ernesto."). Other opponents use it once you are known. It can be changed later in Customize.
- **New Game+.** After you win the Fallen Throne, **Continue Campaign** offers New Game+: start again in Crown City with a new army, harder every cycle:
  - score targets +20% per cycle
  - enemy Queens start Armored (cycle 1), Queens and Rooks (cycle 2), every officer (cycle 3+)
  - Blitz fights 1 move tighter per cycle (never below 60% of par)
  - store prices +10% per cycle
- Your name, Royal Treasury, best campaign and achievements carry over. The title button shows the cycle. A plain **New Campaign** goes back to cycle 0 (your best cycle is kept). Opponents in New Game+ sometimes notice you've done this before.

## v211 — painted ending scenes

- Two new paintings in the ending (`assets/ending/`), with the Crownrunner's face hidden by a solid black mask in both: lifting the Crown of Crowns, and the crowned sovereign looking over the kingdom from a balcony.
- **Order:** after "It was waiting for you." the ending crossfades to the crown painting with "You lift the Crown of Crowns." and a Continue button, then into the transformation as before. After "A new Crownrunner has entered." it crossfades to the balcony painting for "They are coming for your throne, …" and, if you haven't seen the other ending, "A crown can be worn. It can also be broken.", each with Continue; the last Continue ends it. Every line and the reveal order are unchanged.
- The artwork's mock titles, numbers, captions and buttons were cropped off; the first painting's visible face was painted over as a black mask. Text and Continue are the game's own, placed above the iPhone's bottom safe area; the art starts below the top one and is scaled without stretching, keeping the crown in view.
- The true ending, gameplay, balance, music and other screens are unchanged.

## v212 — The King Rises

- When the Crownless King is checkmated the first time, a short cutscene now plays in place of the old two-second banner: the board holds while the mated square cracks and the music dips; the throne appears with his portrait bowed; your four World Crowns glow; he rises ("Not yet."); the view returns to the board as his guard arrives; one of your companions answers by name and personality; then a "Final Throne Phase" card with Continue hands you your turn.
- Seen before on this device: a short version (the rise, "Not yet." and the card). Skip is available from the first frame and ends in the same state.
- Variants: your name (or "Bearer"), New Game+ ("Again, …? The throne remembers you."), and after the ending the guard line names your old army. Hints only: nothing in the scene or in Phase 2 says who he was or what the throne does.
- During Phase 2 he has new capture, hurt and check lines, and speaks when the throne crumbles. His win and lose lines are unchanged.
- The board change and save still happen before the scene, so a refresh during it returns to Final Throne Phase on the saved board with a two-second recap, never a second wave. Phase 2's rules, army, target, anti-stall and scoring are unchanged.

## v214 — New Game+ starts over; an ending that explains "Crownless"
- **New Game+ restarts the campaign.** A finished campaign kept its drafted army, so Continue Campaign skipped the New Game+ offer and reopened the Fallen Throne. Continue now always offers New Game+ once the Crown of Crowns is won, and confirming the new army starts in Crown City with no crowns, carried army or checkpoint (cycle, name, Treasury, best campaign and achievements stay).
- **The drawn figure is gone.** The hooded silhouette, checkered halo and King mark are removed. After "You lift the Crown of Crowns." the painting darkens while the last lines play, then the crowned king appears, cracks and shatters as before.
- **Your soldiers are named with their roles:** "Behind you, Spike, your Knight, and Raven, your Bishop, are calling your name: Ernesto."
- **The story follows the second fall.** The Crownless King now falls for good, hands over the crown ("Take it… So did every king before me.") and is gone.
- **Why you are "Crownless".** After the army calls your name, the balcony painting shows the one moment the crown is worn ("For one moment, the whole kingdom is yours."). Then the throne takes your name and your face (you become the Crownless King), and the Crown of Crowns breaks: its four crowns scatter back to the four Lands and their Rulers rise to guard them again. "The throne can be held. The crown can never be kept." This is why every Crownrunner, and New Game+, starts again in Crown City. The last line, "THEY ARE COMING FOR YOUR THRONE.", now plays over the city.
- **True ending:** "You hold the Crown of Crowns. This time, you do not put it on." (no painting here: both paintings show the crown worn), break it, and the throne never takes your face: you walk down the steps as yourself, by name.
- Tests: `validate-v214.cjs`; v190, v208, v210 and v211 tests updated to the new lines.

## v215 — the crown held, not worn
- The true ending now shows a painted scene (`assets/ending/crown-refused.webp`): your masked Crownrunner before the empty throne, the Crown of Crowns held low at their side, under "You hold the Crown of Crowns. This time, you do not put it on." and its Continue button. The crown then breaks as before.
- Fitted like the other ending paintings (390×844 and 375×667 checked), cached offline and preloaded. The standard ending is unchanged.
- Tests: `validate-v215.cjs`.

## v216 — the throne's hold on the Lands
- **The story:** the World Crowns bind each Land to the Fallen Throne. Wearing the Crown of Crowns keeps the Lands bound (now to you); breaking it frees them.
- **Opponents:** after your first World Crown, about one ordinary opponent in four sounds released when they lose ("Thank you. For a second there, I couldn't hear it."). First clears only, never stage 1, never Rulers; the same opponent always says the same line.
- **Rulers** hint that they served something else (Vex: "I wore that thing ten years, and it never once felt like mine."; Aldric, Athena and Morwen likewise).
- **The road between Lands:** each passage gains one line showing a Land under the hold (people kneeling toward the same horizon at dusk, children playing chess in cellars).
- **Your army:** two lines changed ("The ones we beat today looked relieved to lose."; "Like something up there is listening.").
- **Endings:** standard adds "Four Lands kneel to the throne again. Now they kneel to you."; the true ending adds "In four Lands at once, the Rulers' crowns go dark. For the first time in a hundred years, nobody kneels."
- Nothing before the ending says who the Crownless King was or that the throne takes its kings.
- Tests: `validate-v216.cjs`; v197 passage test now expects five lines.

## v217 — the Lands are free
After the true ending has been seen on this device (wearing the crown frees no one):
- **Title screen:** "Everybody wanted a crown." with "The Lands are free." beneath it.
- **Journey:** each Land's card keeps what its Ruler said "the morning the crown broke" (Vex: "First morning in years I woke up as just Vex.").
- **New Game+:** "The Lands were free. Someone has rebuilt the Fallen Throne, and the crowns have found their Rulers again." The new cycle explains itself.
- **The road between Lands:** the line about each Land under the hold becomes a memory of the free morning ("Crown City remembers the morning nobody knelt. Some of them are hoping you can bring it back.").
- Tests: `validate-v217.cjs`; v197 wiring check loosened for the new line swap.

## v218 — after the crown was broken
- **Where the new crowns come from.** New Game+ after the true ending: "Someone gathered the shards of the Crown of Crowns. Four new crowns were forged from them, four Rulers put them on, and the Fallen Throne has a king again." (It used to say the crowns "found their Rulers again", which made no sense once they were destroyed.)
- **Title** during that campaign: "Everybody wants a crown." / "The crowns were forged again." ("The Lands are free." still shows between the true ending and the next campaign.)
- **The Crownless King** in that campaign: "You broke my crown, {name}. They gathered the pieces. Somebody always does."
- **Last road:** "Ahead, a throne rebuilt from the pieces you left." Passage memories now show only in the campaign after the true ending.
- **Endings the second time:** taking the crown adds "The Lands were free once. You have chained them again."; breaking it again says "Again, nobody kneels. This time, they remember how to stand."
- Tests: `validate-v218.cjs`; v217 updated.

## v219 — the Hunger
The crowns carry a dark power, the Hunger. It makes its wearer stronger and bends them toward the throne; that is how the Crownless King holds the Lands through their Rulers.
- **The whisper grows with each World Crown** (on the crown-claimed screen): it is named at the first ("Old Crownrunners called it the Hunger."), then "Win.", "More.", "Make them kneel.", "Come home." Each crown's card on Journey, and the defended-crown screen, shows its whisper.
- **Rulers:** Vex "ran these streets for myself once. Then the Hunger got in, and I forgot what I wanted."; Morwen: "The Hunger hollows you out from the inside."
- **The Hollow Crown** is what the Hunger leaves: "I wore a crown once. The Hunger ate the rest of me. Now I take them." / "The Hunger took my will... then he took my name."
- One released-opponent line: "The Hunger goes quiet when I lose."
- **Endings:** wearing it: "The Hunger finishes what the crowns began."; breaking it: "The Hunger dies with it."
- Nothing before the ending says who the Crownless King was. Checked on 320×568 and 375×667.
- Tests: `validate-v219.cjs`; v216 and v218 updated.

## v221 — the walk into each Land
- The first time a Land is entered in a campaign, the hooded Crownrunner walks toward it before the Land's chapter card: the Land drifts slowly closer while the figure steps and sways (two steps every 1.1s), with soft footsteps in time (wet cobbles in Crown City, stone and ash elsewhere). About 6 seconds; **Skip intro** or a tap ends it.
- The satchel carries one crown charm per World Crown won before that Land (none in Crown City, four at the Fallen Throne). The Shattered Realm, which had no picture, was composed from the same layers with three charms.
- Art: `assets/intro/` (five backgrounds, five transparent figures, 780×1548, all cached offline). Built from Ernesto's mockups with the baked-in title and button removed; the Crown City background has the figure painted out so only the walking figure moves.
- Reduced motion: a still picture for 3.5 seconds, no footsteps.
- Tests: `validate-v221.cjs`; v211, v214 and v219 updated for v220's ending films.

## v222 — Vantage points for the whole army
- **Any piece except a pawn** can claim a Vantage point (Rooftop, stages 2–4): Knight, Bishop, Rook, Queen or King. Still +1 Tactic (+1 swap when Tactics are full), still one use each, and an enemy piece that gets there first still costs you 1 swap.
- **Pawns pass over them, on both sides**, so neither army can grab one with an opening pawn push. The enemy only chases them with pieces that can take them.
- **They sit in the middle of the board now:** c5 and f5 (or the nearest open squares), plus one on the fourth rank at stage 4, so taking one means pushing forward.
- Every explanation (fight brief, Board key, square label, move preview, log) says the new rule.
- Tests: `validate-v222.cjs`; v200 updated.

## v223 — the Hunger's bargain
- Once you carry a World Crown, pressing Play on a **Stage Battle** (the third fight of a stage) brings an offer: **"The Hunger whispers"**, a boon and a price for that battle. Both grow with the World Crowns you carry (1–4):
  - **Power:** start with +1–4 Tactics (extra become swaps) · score target +8% per crown
  - **Greed:** winning pays +$3 per crown · start with 1 fewer swap
  - **Fury:** every capture gets +1 Brilliance per crown · that many of the enemy's strongest pieces start Armored
  - **Reach:** +1 swap (+2 from three crowns) · pay $2 per crown now (not offered if you can't pay)
- **Take it** or **Refuse**. One offer per Stage Battle; a retry after a lost life is not offered again. Never in the Gauntlet or Crown Matches.
- Each choice is counted for the campaign, and the endings remember: wear the crown and "You fed it N times. It remembered every one."; break it and "You refused it N times. It never owned you."
- Tests: `validate-v223.cjs`; v222 version check made forward-compatible.

## Automatic tests
`.github/workflows/tests.yml` runs every `validate-*` test and the balance audit on each push to main and on every pull request.

## v224 — they can tell how you answer the Hunger
- **Rulers notice.** If you have mostly fed the Hunger this campaign, or mostly refused it, Aldric, Athena, Morwen, the Hollow Crown and the Crownless King add a line when you first face them (Morwen: "Every bargain you took left a shadow on you." / "You refused it again and again. The shadows noticed."). Nothing on a tie or before your first bargain; Vex is fought before any bargain, so he has none. The line is spoken in the opening speech bubble.
- **Your record:** Journey shows "The Hunger · Fed N · Refused N" with a note on where you stand, and each new bargain shows "So far: fed N · refused N".
- Tests: `validate-v224.cjs`.

## v225 — supply crates and a Bounty worth hunting
- **Supply crates (Harbor, stages 2–4; were crate traps).** Any piece except a pawn breaks one open: the first gives +1 Tactic (a swap if Tactics are full), the second cash that grows with each Land ($3 in Crown City and up), the third +1 swap. An enemy piece (not a pawn) that reaches one first loots it and gains 1 Armor, and the enemy now races for them. They're placed like the Royal Banner, on squares no officer or King on either side can reach with its first move (420 crates checked across 180 fights, all fair).
- **Bounty (Midnight Market).** The $ tag goes on a Rook, Bishop or Knight (the Queen or a Pawn only when none is left). Capturing it scores **double** and still pays $3–4. Each piece it takes from you costs **1 swap** instead of $1.
- Every explanation (fight brief, Board key, square labels, move preview, piece info, Dockmaster Dee's line) matches.
- Tests: `validate-v225.cjs`; v160, v199, v200, v204, v222 and v224 updated.

## v226 — New Game+: Edicts, and your old army on the throne
- **Edicts.** Starting a New Game+ cycle, you choose 1 of 3 Edicts (ones you don't already have). They stack for as long as you keep going in New Game+; a plain New Campaign clears them. Each adds **+15% to your campaign score**. Never in the Gauntlet or Crown Matches.
  - **Iron Rulers:** in Ruler fights, the enemy's two strongest pieces start Armored.
  - **Vanguard:** in Stage Battles, enemy Knights and Bishops start Armored.
  - **Hungry Crowns:** the Hunger bargains from your first Stage Battle, and refusing costs $2.
  - **Short Fuse:** Blitz fights have 1 fewer move.
  - **Bound Hands:** every fight starts with 1 fewer swap.
  - **Fragile:** each new army starts with 2 lives instead of 3.
  - **Royal Tithe:** store prices +15%.
  - The New Game+ offer and Journey list the Edicts in force.
- **The Crownless King fights with your previous army.** In a later campaign (after an ending other than the true one), his pieces are the army you brought to the throne last time, in your formation mirrored to his side, each named after the soldier it was. A smaller army is filled out with Pawns to 16; extra pieces stand behind a screen of pawns. If the opening fairness check rejects it (only extreme armies, like eight Queens), he uses his own army, still with your soldiers' names.
- Tests: `validate-v226.cjs`; v224, v225 and the balance audit updated.

## v227 — first-time tips, and a ceiling on New Game+ targets
- **Board marks:** the first fight with a Green Light, Supply crate, Vantage point or Bounty highlights the Board key: tap a marked square to see what it does, or open the key for the full list. (The Royal Banner keeps its own tip.)
- **The Hunger keeps count:** after your first bargain, a tip says the Rulers notice and the ending remembers, and where to see your record.
- **Edicts:** after choosing your first Edict, a tip says they stay for every cycle and add +15% each.
- Each shows once, to every player (existing players included, since these systems are new).
- **New Game+ targets are capped.** They rose +20% every cycle with no limit while Blitz fights also lost a move each cycle, so by cycle 3 a Blitz target was 1.6× what a strong army scores in its moves (2× by cycle 5). Now: +20% per cycle up to **+60%** (cycle 3); Blitz rises half as fast, up to **+30%**. Measured against army capacity across 170 fight positions: normal fights top out at 1.6×, Blitz at 1.3×, at any cycle. Past cycle 3, New Game+ gets harder through Edicts. The New Game+ offer shows both numbers.
- Tests: `validate-v227.cjs`; v210 updated.

## v228 — story achievements and a cleanup
- **Nine story achievements** in a new "Story achievements" section (kept across campaigns, never from Crown Matches):
  - Long Live the King · Crownbreaker · Know Thyself · Haven't We Done This Before? (hidden until earned, so the twists stay secret)
  - Iron Will: finish a campaign without feeding the Hunger once (refusing it at least once)
  - Well Fed: take 10 of the Hunger's bargains in one campaign
  - By Royal Decree: finish a campaign with 3 or more Edicts in force
  - Quartermaster: open 3 supply crates in one fight
  - Bounty Hunter: capture the bounty piece within your first 10 moves
- **Crown Command code removed** (retired in v196): about 21 KB of abilities, menus, board highlights and choice screens. The turn, promotion and Gambit helpers that lived beside it stay. A fight saved with old Command data simply drops it when it loads.
- Tests: `validate-v228.cjs`; v196 and v227 updated.

## v229 — a faster first launch, and marks in the Gauntlet
- **First download about 40% smaller (≈11.8 MB → 7.1 MB).** The offline cache listed the 1.3 MB game page three times (`./`, `./index.html` twice); it now saves it once. The ending paintings and the walk-ins for Lands II–V (2.1 MB) are no longer part of the first download: they're cached when first shown, and topped up quietly about a minute into the first session (skipped on data saver or 2G), so the whole game still works offline. Checked in a browser: 39 files on install, 57 after the top-up, and an offline reload shows the ending art.
- **Arena marks.** From wave 3, every Gauntlet wave brings its circuit's board mark, with the same rules as the campaign: the **Royal Banner** (Downtown), **Vantage points** (Rooftop), **Supply crates** (Harbor) or a **Bounty** (Midnight Market). The wave card names it, and the Board key explains it. Waves 1–2 stay plain; Crown Matches never have marks.
- Tests: `validate-v229.cjs`; v160 and v228 updated.

## v230 — the Daily Run (replaces the Gauntlet)
- **One short run a day, the same for everyone on that date.** 10 waves, two in each Land (Crown City → the Fallen Throne), bosses at waves 5 and 10, board marks from wave 3. Waves, enemy armies and reward offers come from the date; the enemy's moves are its own.
- **Pick 1 of 3 rewards after every wave:** recruit a piece, train a piece type, a relic, a card, or a life (only what still fits is offered).
- **3 lives.** A lost fight replays the wave; a stalemate replays it with no life lost; the last life ends the run.
- **Score:** points from won waves, +1,000 per wave cleared, +3,000 for all ten, +100 per $ you finish with (crates and bounties pay cash). Replays allowed: the day's best counts. A **streak** counts the days in a row with a finished run.
- **Title panel:** today's best and your streak; Continue / Play today's run / Play again; Records show the last 14 days, streak and best ever.
- Built on the Gauntlet's engine and its separate save space. The endless mode, Arena Tokens and the Armory no longer appear; an old endless run in progress is not continued (starting the Daily Run replaces it).
- Tests: `validate-v230.cjs`; v229 version check updated.

## v231 — campaign difficulty: Easy, Normal, Hard
- **Chosen once, when a campaign starts** (New Campaign, and each New Game+ cycle after the Edict). It stays for that whole campaign. Older saves are Normal.
- **Enemy armies are the same size on every difficulty.**
- **Easy:** score targets ×0.75, Blitz +2 moves, enemy AI 150 rating points weaker with looser move choices, +$2 for each new army, 5 lives (4 with Fragile).
- **Hard:** score targets ×1.2, Blitz −1 move (never below 60% of par), enemy AI 150 points sharper (up to the 1700 ceiling) with tighter move choices, −$1 for each new army, 2 lives (1 with Fragile).
- **Achievements** (Story group): The Long Road (finish on any difficulty), Rightful Claim (Normal or Hard), Heavy Is the Head (Hard). A harder finish earns the easier ones; a campaign finished before v231 counts as Normal.
- The difficulty shows on the Continue Campaign button and the Journey header. The Daily Run and Crown Matches are never affected.
- Tests: `validate-v231.cjs`; v210, v226, v228, v230 checks and audit-balance updated.

## v232 — Hard mode balance check, old Gauntlet code removed
- **Hard + New Game+ is capped at the New Game+ ceiling.** Hard's ×1.2 and New Game+'s rise together stop at +60% (Blitz +30%), and Hard's one-fewer Blitz move counts toward New Game+'s 3-move cut. Hard alone (×1.2, −1 Blitz move) is unchanged; past the ceiling Hard stays harder through its sharper AI and 2 lives.
- **Balance audit:** `audit-balance.mjs` now checks every fight on Easy, Normal and Hard at New Game+ 0–3 (2,940 checks): Easy never asks more than Normal, Hard never less, and Hard's hardest fight never asks more than Normal's hardest at New Game+ 3. `BALANCE-AUDIT.md` has the table.
- **Removed (about 37 KB):** the endless Gauntlet's Arena Tokens, Armory, equipment (Shield, Emblem, Charm, Crest, Medallion, Seal), wave preparations (Banner, Scout Lens, Temporary Shield), endless end screen and records, and the v152/v153 save migrations, with their CSS. Nothing reached them since v230. An old endless save is still simply replaced by today's Daily Run; the Daily Run never opens a store.
- Tests: `validate-v232.cjs`; v210, v226, v227, v230, v231 checks updated.

## v233 — share your Daily Run, and a tip about Easy
- **Share result** on the Daily Run end screen: the date, one square per wave (green cleared, a crown for a cleared boss wave, red where the run ended, black not reached), waves and score, the streak from 2 days, and the game's link. It uses the phone's share sheet, otherwise copies to the clipboard ("Copied!"), otherwise shows the text to copy. The wave squares also show on the end screen.
- **Easy tip:** the first time a campaign falls in Crown City on Normal or Hard (first campaign, not New Game+), the Game Over screen mentions Easy for the next campaign. Shown once ever; nothing changes mid-run.
- Tests: `validate-v233.cjs`; v232 version check made forward-compatible.

## v234 — Daily Run: today's route and a records calendar
- **Today's route** in the Daily Run intro: the ten waves grouped by Land, each with its rule (Iron Wall, Toll Collectors, Double Movers, High Stakes or no special rule), the two Boss waves and the board mark from wave 3. It is drawn exactly as the waves will be (same seed; `gWavePlan` is the wave draw with no side effects, used by both the preview and the real wave), so it always matches. The enemy's formation is still a surprise.
- **Records calendar:** one month at a time with ‹ › between months that have runs. Each played day shows its best score, shaded by waves cleared (gold when all ten fell); tap a day for score, waves and plays. Today is outlined.
- History now keeps about a year of days (was 60), and Best ever is kept even after its day is pruned.
- Tests: `validate-v234.cjs`; v233 version check made forward-compatible.

## v235 — the Hunger comes only sometimes
- The Hunger no longer bargains before every Stage Battle. Each eligible Stage Battle (you carry a World Crown, or Hungry Crowns is on) it comes with a **1-in-4 chance**, **never two Stage Battles in a row**, and at the latest after 6 quiet ones. About 15 bargains in a whole campaign instead of about 64.
- The roll comes from the campaign and the battle, not a random draw at the moment, so losing a life or reloading never re-rolls it.
- **Well Fed** now needs 6 bargains taken in one campaign (was 10). Hungry Crowns' description updated.
- Tests: `validate-v235.cjs` (200 simulated campaigns); v228 and v234 checks updated.

## v236 — bigger Hunger bargains with real prices
Since v235 the Hunger comes rarely, so each bargain is bigger (n = World Crowns carried, 1-4):
- **Power:** +2n Tactics (extra beyond the cap become swaps) · score target +10n%.
- **Greed:** winning pays +$5n · your strongest piece (not the King) sits out this battle (it stays in your army).
- **Fury:** every capture +2n Brilliance · n+1 of the enemy's strongest pieces start Armored.
- **Reach:** +2 swaps (+3 with 3+ crowns) · pay $3n now.
- **Blood (new, lasting):** your strongest piece type gains a level for good · one of your Pawns, named, is gone for good. The offer says "This bargain lasts beyond this battle."
- Reach needs the cash, Blood needs a Pawn and a type below the top level; otherwise the offer becomes Power. The offer text now reads "The Hunger rarely comes. Each World Crown you carry makes its bargain bigger, and its price real."
- Tests: `validate-v236.cjs`; v223 effect checks updated to the new sizes.

## v237 — no more old faces flashing before the paintings
- Painted opponents (the Iron Kingdom onward, 43 of them) showed their old drawn face underneath the painting, and it was visible for a moment while the painting sheet loaded. A painted opponent now shows only its painting; Crown City's opponents, who have no painting, keep their drawn faces.
- The three painting sheets are loaded and decoded ahead of time: this Land's sheet a second after start-up and at each fight, the others when the browser is idle (skipped on data-saving or very slow connections).
- Tests: `validate-v237.cjs`; v192 check updated.

## v238 — playtest balance: Blitz and the Iron Kingdom
From an 816-fight playtest (the game's AI playing your side at two strengths, all three difficulties):
- **Blitz fights get 2 grace moves on every difficulty** (Easy keeps its own 2 on top; Hard stays one fewer than Normal). Grace moves are left out of the target, so it doesn't rise with them. Easy's 2 no longer raise its own target either.
- **The Iron Kingdom eases in.** Crown City's targets are scaled down per Circuit (Rooftop ×0.60, Harbor ×0.84, Midnight ×0.70), and the Iron Kingdom went straight back to full size (its Rooftop boss asked 2,230 against Crown City's 1,340). It is now a halfway step: Rooftop ×0.77, Harbor ×0.92, Midnight ×0.84, and its Blitz fight ×0.80. Later Lands are unchanged.
- Rerun, Normal: Blitz fights won 12–25% → 38%; Iron Kingdom fights 59–68% → 68–75%; its Circuit boss battles 0–17% → 8–50%. (The AI doesn't use Tactics, swaps, cards or the Hunger, so real players do better; the changes are what matter.)
- Example, the Iron Kingdom's Blitz on Normal: 12 moves for 970 points → 14 moves for 770.
- Tests: `validate-v238.cjs`; v210 check updated; `BALANCE-AUDIT.md` regenerated.

## v239 — playtest balance for the last three Lands
From a 1,224-fight playtest of the Olympian Court, the Road and the Fallen Throne:
- **Rooftop and Midnight Circuit bosses** (the Stage-4 fights) in those three Lands ask ×0.85 and the enemy plays one Circuit step (75 rating) weaker. They had been won 0–25% of the time on Normal.
- **Blitz ×0.80 in every Land after Crown City** (the Iron Kingdom had it since v238).
- **Easy's enemy gets weaker the further you go:** −150 in Crown City and the Iron Kingdom, −200 in the Olympian Court, −250 on the Road, −300 at the Fallen Throne (was −150 everywhere).
- Rerun on Normal, those boss fights: 12–31% → 19–62%; Blitz 0–50% → 25–75%. Easy, all fights: 47–85% → 57–87%.
- Tests: `validate-v239.cjs`; v231 check updated; `BALANCE-AUDIT.md` regenerated.

## v240 — the Hunger's taken Pawns are remembered, and a playtest tool
- **Taken by the Hunger:** every Pawn a Blood bargain takes is remembered by name for the campaign. The Journey's Hunger box lists them ("Taken by the Hunger: Tess and Gage"), and the endings speak of them: the crowned ending says "Tess and Gage never came home. It kept them."; the ending where the crown is broken says "Tess and Gage are still gone. Some prices stay paid." A new campaign starts clean.
- **Playtest tool:** `node tools/playtest.cjs` plays real fights headless (the game's AI on your side against the real enemy AI) and prints win rates per Land, difficulty, player strength and fight type. Options: `--lands`, `--diffs`, `--me` (900 casual, 1400 solid), `--seeds`, `--level`, `--circuits`, `--stages`, `--out`. Example: `node tools/playtest.cjs --lands=greek --diffs=normal --seeds=2`. It doesn't use Tactics, swaps, cards or the Hunger, so compare results between builds rather than reading them as absolute. Not part of CI (it takes minutes).
- Tests: `validate-v240.cjs`.

## v241 — Beaten on Hard
- Once you finish a campaign on Hard (the Heavy Is the Head achievement), a gold crown mark with your name ("♛ Ernesto · Beaten on Hard") shows on the title screen above your runner title and under the Journey's heading, and the Journey gets a gold frame. It stays for good, whatever difficulty you play next.
- Hard playtest of all five Lands (680 fights, `tools/playtest.cjs`): Hard stays 9–25 points below Normal in every Land after v239's easing, so it isn't soft. Its hardest spots are Blitz in the Iron Kingdom and the Olympian Court and the early Rulers; left as they are, since Hard is meant to be hard.
- Tests: `validate-v241.cjs`.

## v242 — "Previously…" when you come back
- After 3 or more days away from the campaign, Continue Campaign first shows a short recap: where you are (Land and stage), your World Crowns by name, the difficulty and New Game+ cycle (if not Normal / first cycle), your army (pieces, lives, $), your Edicts, and how you've answered the Hunger, with the Pawns it took. One tap on Continue goes on as before. It shows once per visit and never spoils the story.
- "Away" is measured from the campaign's last save on this device (or a newer cloud save).
- Tests: `validate-v242.cjs`.

## v243 — the Hunger's arrival, and a full-game health check
- **The Hunger arrives with its own sound:** a low, falling drone under a breath, then a slow heartbeat. The screen's edges darken to red for about two seconds and the offer fades in. Only when a bargain is actually offered; with reduced motion it's a gentle fade.
- **Health check:** a full campaign was driven in the browser from New Campaign to the Crownless King (all 85 battles, every screen advanced by its own buttons, the Hunger answered both ways), then both endings, then New Game+.
  - Found and fixed: tapping a Playbook card during the short victory show after a won fight threw an error. Card taps now do nothing once a fight is won.
  - Everything else played through without errors: Lands, stores, events, crown ceremonies, the Fallen Throne, the crowned ending, the broken-crown ending (offered from the second finish on, as designed) and the New Game+ start (Edict, difficulty, army).
- Tests: `validate-v243.cjs`.

## v254 — enemy Armor works
- Enemy pieces can carry Armor (the Hunger's Fury bargain, looted supply crates, Edicts), but your own attacks captured them as if it weren't there. Now an attack on an Armored enemy works like the enemy's attacks on yours: one layer breaks, nothing is captured or scored, your piece stays where it was, and the turn passes. Your King is knocked back to a safe square instead. The next attack, once the Armor is gone, captures normally.
- The move preview says "Armor blocks · −1 layer" instead of promising points.
- Unchanged: Armor doesn't protect a piece that is giving check, and your own pieces' Armor works as before.
- Tests: `validate-v254.cjs`.

## v255 — Armor and check, reworked
- **A piece giving check keeps its Armor** (before, any Armored piece that gave check lost all its Armor on the spot). The checked side has to get out another way: move the King, block, or capture a different checker.
- **Only when capturing the checker is the only way out of check** does that capture go through, Armor and all. So Armor can never force a checkmate that can't be answered.
- Same rule for both sides, and the enemy AI's own search follows it (it never plans an illegal bounce while in check, and it finds the capture when that's its only way out).
- Text updated: the board's Armor badge, piece info, the Help key, and the one-time tip now explain "only way out of check".
- Tests: `validate-v255.cjs`; the v254 check updated to the new rule.

## v257 — the enemy AI understands its own Armor
- The AI's search only knew about Armor on your pieces, so it treated its own Armored pieces as capturable: it wasted moves protecting them and never used them boldly. Now it sees Armor on both sides: it values its own (+60 per layer, like yours), knows your attacks on its Armored pieces bounce (v254), and follows the v255 check rule in both directions.
- Example from the tests: with your Pawn attacking its Queen and your Rook hanging elsewhere, an unarmored Queen is saved (3 of 3 games), while an Armored Queen stays put and the AI takes your Rook (2 of 3).
- Thinking time unchanged (checked against v256 in the same fight).
- Tests: `validate-v257.cjs`.

## v258 — New Game+ Armor eased (and an Armor-aware playtest)
- Enemy Armor became real in v254 and the AI learned to use it in v257, but New Game+ had been tuned when it did nothing, and cycle 3 armed every enemy officer (5–7 pieces). A 1,224-fight playtest showed 3 Armored pieces alone cut a solid player's wins from 73% to 49% (Rulers 67% → 17%).
- New Game+ now arms the enemy Queen in cycle 1, the Queen and one Rook in cycle 2, and the Queen and both Rooks from cycle 3 on: never more than 3 pieces. The New Game+ offer says so.
- Unchanged: the Fury bargain, Iron Rulers, Vanguard and crate Armor (all chosen by you or earned in play).
- `tools/playtest.cjs` now respects enemy Armor (your attacks bounce) and takes `--armor=N` to arm the enemy's N strongest pieces.
- Tests: `validate-v258.cjs`; v210 check updated.

## v260 — the Wheel (New Game+ story)
- New Game+ now has a story that follows the ending you chose. Each new cycle is a "Turning" of the Wheel (The Second Turning, The Third Turning…).
- If you wore the crown: you became the Crownless King. A new Crownrunner sets out (you name them, or keep your name), and the King on the Fallen Throne is the one you became. The four Rulers greet the new runner with fresh lines, and the King remembers being you.
- If you broke the crown: the crowns grew back, and the throne chose the Ruler who fed the Hunger most during your run (ties go to the later Land). That Ruler waits as the Crownless King and says so.
- The New Game+ offer explains each rule as part of the story (the crown's iron spreads to the King's guard, every Land pays tithe). Edicts are framed as the new King's decrees or the Hunger's terms.
- Breaking the crown again on New Game++ or later adds one closing line.
- Saves: the Hunger now counts how much you fed it in each Land; older saves simply start counting.
- Tests: `validate-v259.cjs`; v217, v218, v223, v226, v231 and v258 checks updated.

## v262 — Save code (back up or move your progress)
- Crownfall keeps progress only in the browser, so clearing site data or changing phones lost everything. The title screen now has a **Save code** button.
- **Copy save code** puts one code on the clipboard; **Save as file** saves it as a small .txt file (on phones, the share sheet). Paste it into notes or email it to yourself.
- **Load save code** (paste) or **Open a save file** shows whose save it is (name, crowns, New Game+ cycle, when it was saved) and asks before replacing anything.
- The code carries everything: Campaign (with any fight in progress), Daily Run and records, achievements, your Crownrunner and sound/music settings. It is compressed and has a check, so a code cut off while copying is refused instead of loading half a save.
- Loading keeps this browser's previous progress once: **Undo last load** puts it back.
- Tests: `validate-v261.cjs`.

## v263 — the Hunger feeds its Ruler
- The Hunger lives in the crowns, so what you feed it in a Land now goes to that Land's Ruler (Vex, Aldric, Athena, Morwen; not the Fallen Throne).
- Each bargain you take in a Land arms one more of that Ruler's strongest officers for the Ruler's fight (up to 2). Enemy Armor in a Ruler fight still stops at 3 pieces; past that, a feed raises the score target 10% instead.
- Refuse it every time it comes in a Land and that Ruler goes hungry: score target −10% in the Ruler's fight.
- The bargain says so ("Feed it here and King Aldric grows stronger. Refuse it and King Aldric goes hungry."), the Ruler's fight opens with a note saying what changed, and each Ruler has a new opening line for fed and for starved.
- Refusals are now counted per Land (feeding already was, since v259). Older saves start counting now.
- Playtest (Ruler's Road, Normal, 64 fights per row, the tool's simplified player): no Armor 39% wins, 1 Armored piece 32%, 2 Armored pieces 25%.
- Tests: `validate-v263.cjs`; v223 check updated.

## v264 — lettering and color
- v245 set nearly all text in Georgia and the phone's own system font, so the game read plain and every Land looked the same. The fonts each Land already loads are now used again:
  - Headings, Land names, opponent and Ruler names, crown names and buttons use the Land's own lettering: Crown City Permanent Marker, the Iron Kingdom MedievalSharp, the Olympian Court and the Fallen Throne Cinzel, the Shattered Realm Cinzel Decorative.
  - Body text (descriptions, tips, story lines) is Rubik on every phone.
  - Numbers (score, target, cash, Material, Brilliance, the Journey's crown count) are Barlow Condensed bold, like a scoreboard.
  - Crown City keeps the marker for big words; its small labels and the move hint use clean lettering so they stay readable.
  - The Journey shows every Land's card in that Land's own lettering, whichever Land you are in.
- Color with a purpose: opponent names and tip headings in the Land's accent color, score and the fight's target in gold, Crown City's store headings in gold.
- Readability fixes: Crown City's store headings, notes and "How it works" were dark text on a dark page; the Material number was black on dark blue; the Fallen Throne's opponent names are a lighter red.
- Tests: `validate-v264.cjs`.

## v265 — text waits for your tap; no more stuck screens after a match
- Every message now stays up until you tap: opponent speech, your army's chatter, challenge and achievement banners, tips, opponent and wave cards, circuit arrival, Land cards, reinforcement banners, new recruits, Stage cleared / Ruler defeated, and every line of the crown walk, ceremonies and endings. Cards and scene lines show a faint "Tap to continue". One tap moves on (the v154 tap rules are unchanged). Waiting text sets no timer at all.
- Stuck-proofing:
  - A message that ignores a tap is removed anyway, so nothing can sit on screen swallowing every tap. The circuit arrival card now closes from a tap anywhere.
  - The first "Reinforcements" banner can no longer leave a fight frozen (it continues however the banner goes away).
  - If a victory animation ever fails, it is cleared and the rewards window still opens (campaign and Daily Run).
  - If the board is ever left with the match over and nothing to tap for 6 seconds, a "Match over · Continue" button appears (the result is already saved).
- Checked with an automated player that plays real fights by tapping (about an hour across runs): memory, timers and listeners stay flat over 20 matches.
- Tests: `validate-v265.cjs`.

## v267 — Blitz countdown you can't miss
- The Moves left tile drains as you play (a bar along its foot), turns amber at 5 moves, red and pulsing at 3, and reads **Last move** at 1. Each move spent makes the number tick.
- At 5, 3 and 1 moves the board flashes the count (amber, then red, then "LAST MOVE") with a warning beep, and a buzz on phones that support it. It fades by itself and never blocks a tap.
- The goal bar says "last move" instead of "1 moves left".
- The opponent's Elite/Rival/Intro badge uses the compact number lettering, so "Stage 3 of 4" fits again in the wider Olympus and Throne fonts.
- Tests: `validate-v267.cjs`.

## v268 — fix: the circuit arrival card was stuck
- The circuit arrival card ("Knights of Ruin · Circuit 3 of 4…") fills the screen, so every tap lands on it. It waited for a "click", but the tap rules (v154) throw away the click that follows a tap on a card, so it never closed. Before v265 its timer hid this; with text waiting for your tap, it stuck.
- It now closes on the tap itself, and any card that can close itself now always does when you tap inside it.
- Tested with iPhone touch emulation and a mouse: v267 stayed stuck, v268 closes on every tap.
- Tests: `validate-v268.cjs`; v265 check updated.

## v269 — Armor knockback on a checker; no more invisible tap-blocker
- **Knockback (Ernesto's choice):** when an Armored enemy piece is checking your King, your attack on it breaks one layer and knocks it back one square, straight away from your attacker, or to the nearest open square that ends the check (never onto a piece or a crate). If no square ends the check, the attack still isn't allowed. Your attacks only; the enemy answers your checks as before (v255). The move preview shows where it goes.
- **A refused tap says why:** "Your King is in check, that move doesn't get it out…", "…would leave your King in check", or why an Armored checker can't be knocked out of check.
- **Fix (since v254):** selecting a piece that could attack an Armored enemy crashed the board drawing partway, so some move dots never appeared.
- **Fix (likely the after-match freeze):** a challenge banner puts an invisible tap-catcher over the screen. On phones it could never close itself (blocking the touch also cancels the click it waited for), and if the match ended with a banner up it was never removed, leaving an invisible sheet over the store or map that ate every tap. It now closes on the touch, leaving a fight clears it, and the safety check removes any empty one.
- **Fix (since v265):** an achievement banner over a window (like the Journey) couldn't be tapped away; now it can.
- The "Who moves first?" dice result now stays until you tap (it used to vanish in under a second).
- Tests: `validate-v269.cjs`; v254 and v255 checks updated for the new rule.

## v271 — a bigger starting army, Speedy Rico's first race, and the old dice
- **Starting-army budget by difficulty:** Easy 22 points, Normal 20, Hard 15 (it was 15 for everyone). The difficulty choices say so. Quick picks spend the whole budget (Classic on Normal: 2 Rooks, Bishop, Knight, 4 Pawns; Heavy hitters: Queen, Rook, 6 Pawns); on Hard they are the old 15-point ones. Applies to new campaigns (the draft happens at the start).
- Playtest, Speedy Rico's Blitz on Normal (casual player, 32 fights each): 15 points won 63%; an extra Rook (20) 81%; Queen and Rook (20) 88%. A solid player won every time with each.
- **Speedy Rico's first race:** on Easy and Normal his Blitz gives 2 more moves until you beat him once in this campaign (16 → 18 on Normal). Hard gets no help. This helps campaigns already in progress too.
- **Dice:** "Who moves first?" is back to the v268 behaviour, closing by itself after the result (Ernesto's request).
- Playtest tool: `--boss`, `--roster` and `--blinds` options.
- Tests: `validate-v271.cjs`; v269 check updated for the dice.

## v273 — fewer screens at the start of a Land
- From beating a Ruler to your first move in the next Land went from 13 screens to 9 (Ernesto: "switching between too many screens").
- **One arrival scene:** the road story ("The road to the Iron Kingdom…"), the walk and the Land's card are now one scene: the hooded walk plays while the story appears one line per tap, and it ends on the Land's description and Ruler hint with "Tap to begin". Skip intro still ends it at once.
- **No choosing when there's no choice:** reaching a new Land from the last one goes straight into its first circuit (the only one open). The Land page is still there any other time you open it.
- **No arrival card on a Land's first circuit** (you just saw the Land); its rule and clue show at the top of the stage map instead. Circuits 2-4 keep their arrival card.
- Now: Ruler defeated → achievements → rewards → crown ceremony → the walk with the story → store → stage map → opponent card → dice.
- Tests: `validate-v273.cjs`; v197 and v221 checks updated.
