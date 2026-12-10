# TOR-T16 round 1: Hole.io on the iPhone, as a genre reference (~15 min)

## Why

Before the beam's pull, bumping and the size-up moment are built (TOR-T19, TOR-T20, TOR-T23), we want to know how
a hole game makes taking things feel physical and makes steering need care. The readers cover what is written
about it; this round adds what only playing shows: how it feels under the finger. Nothing of our own game is
tested here. Your notes go into `docs/research/genre-feel.md` as a playtest source (TOR-T16-Q3).

## Where to start

- The iPhone 13: the side switch set to ring (no orange showing), volume up.
- Hole.io (free) from the App Store. **Writes:** installing it (undo: hold its icon, Remove App, Delete App) and
  the answers to its first pop-ups. Close them like this: tracking, Ask App Not to Track (undo: Settings, Privacy &
  Security, Tracking); notifications, Don't Allow; any offer or trial, its small X. A free trial is a purchase:
  start none, and buy nothing. It shows ads between rounds; close them.
- If the game has a settings gear, turn its sound and vibration on.
- Start with the big play button, whatever mode is selected. Rounds are short (the game shows a timer). Other holes
  bigger than yours can swallow yours; that is part of it. If there is a solo mode (eat as much of the city as you
  can), play one round in it as well.
- Which rows when: round 1, R1, R5, R6; round 2, R2, R3, R4; R7 and R8 at the end; R9 any time. In the solo round,
  answer R8 again for its end screen.
- **Optional:** screen-record one round (Control Center, Screen Recording; it records the game's sound, not
  vibration). If the button is missing, add it: Settings, Control Center (iOS 17), or in Control Center press and
  hold, Add a Control (iOS 18 or later). To stop: tap the red pill at the top, Stop. It lets the timings be read
  frame by frame on the PC. One more write: a video in Photos (undo: delete it). Skip it if getting the video to
  the PC is a bother; the video stays out of git.

## Rows

One main question each. A rough guess is fine where a time is asked; try it twice.

- **R1 Small things going in.** Before a small thing (a person, a cone, a bench) is over the edge, does it slide
  toward the hole (a pull), or does it only fall once it hangs over? And about how long from its edge crossing the
  rim to gone?
- **R2 A thing that only just goes in.** Whenever something hangs on the rim or wedges before it drops: did you
  have to centre the hole on it? If you moved away early, did it stay out?
- **R3 A thing too big to take.** Drive into a thing far too big (a building early on). Does it stop the hole,
  does the hole pass under it, or does the thing wobble? Could you tell it was too big before you touched it, and
  by what (its size, a mark, a colour)?
- **R4 Growing.** When the hole gets bigger, what do you see and hear (the camera pulls back, a ring or bar
  fills, a sound, a word on screen)? A moment you notice, or does it just happen?
- **R5 Each thing taken.** What happens for each thing eaten: a sound, a number popping up, a vibration in your
  hand? Which would you miss most if it were gone?
- **R6 Starting and stopping.** When you start sliding, does the hole set off at full speed at once or speed up?
  When you lift your finger, does it stop dead or glide? Does the camera or anything else sway, lag or bounce?
- **R7 Steering with care.** Did a thing you aimed at stay out because you moved off too soon or passed beside
  it? Never, a few times, often? Fair or annoying?
- **R8 The end of a round.** What does the end screen show: a rank, stars, a score, a percentage? Is it only
  shown, or does it unlock something?
- **R9 Anything odd**, or anything you liked that our saucer should have.

## Your reply

One short line per row, e.g.:

```
R1 pull yes/no, ~? s and ~? s
R2 centre needed yes/no, stayed out yes/no
...
R9 ...
```

A screenshot only for R8 if the end screen is easier shown than told (a picture in Photos; undo: delete it after
it is on the PC). It is another company's screen: it stays
out of git (in `art/references/screens/`, which git ignores), and the results describe it in text.

## Automatic (done)

Nothing of ours to run: the round is about another game. Round check (round-checker, 2 runs): 14 found, 14 fixed,
0 open. Run 1, 10 (the sound switch and the game's toggles; the first pop-ups and trials as writes with undo; the mode and the
other holes; R6 asked as start and stop; the pull asked in R1; R2 without "the biggest"; timings tried twice and
the optional screen recording; one line per row and which rows in which round; the R8 screenshot kept out of git;
R7's wording). Run 2, 4: how to add and stop the screen recording; neutral reply examples; R9's and the solo
round's place; the screenshot's undo. Its own checks: never-words on the checklist, 0 hits; its fail case, a text holding a listed word,
1 hit; `art/references/screens/` ignored by git, `art/references/` not (its fail case). Cannot tell: the facts about Hole.io's first screens and modes, which only the phone shows; the wording
works either way.

## Results

The user's reply (2026-12-10), with 12 screenshots kept out of git (the chat's uploads; they show another
company's art and name). What the screenshots show is this chat's reading of them [V, seen].

- **R1:** "sometimes they do slide". Settles: the hole pulls some things toward it before they fall.
- **R2:** "yes, it happens with tall buildings sometimes". Screenshots: a tall building lies across the rim, then
  tips in. Settles: big things hang on the rim before they drop.
- **R3:** "it becomes transparent. I could tell if something won't fit as it's larger than my hole". Screenshots:
  a too-big building over the hole is drawn see-through; the hole passes under it. Settles: Hole.io does not block
  the hole; it fades what covers it, and size against the hole is the only fit cue.
- **R4:** "a sound + camera pullback + some sparkles + UI level change". Screenshots: a "Size N" label with a
  yellow bar under the hole fills toward the next size (no ring in this version).
- **R5:** "a unique sound for each item". Screenshots: "+1" numbers pop out of the hole, with sparkles.
- **R6:** "start at full speed, very fast acceleration and smooth stop". Screenshots: a floating stick drawn where
  the finger lands.
- **R7:** "yes, very rarely though".
- **R8:** screenshots. The current Hole.io is level-based: a goal of points ("Eat everything until you get 1000
  points!") with a points bar and a clock ring; the win card says "Well Done!" with confetti, pays 200 coins and
  fills a bar (2/15) toward unlocking the next island. No stars. Hole skins unlock by a rewarded ad (27) or sell
  for 0.99 EUR each (16).
- **R9:** "no".

All rows done. Unknown still: how long a take lasts (no recording was made), and what the skull counter on the
HUD counts.
