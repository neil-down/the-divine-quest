# Content depth: schema and the depth bar

Both repos were green on every test while the games were empty. A probe like
`ascJourneyChips` asserts `count === 30` — thirty chips rendered fine with one
paragraph of text behind each. Structure is not substance.

`scripts/depth-gate.mjs` measures the thing that actually matters. Run it before
believing a green suite:

```
node scripts/depth-gate.mjs            # report
node scripts/depth-gate.mjs --enforce  # exit 1 below target
```

## The bar

| Measure | Floor | Why |
|---|---|---|
| scenes per chapter | 3 | one scene is a screen, not a chapter |
| words per scene | 150 | ~150 words is a beat; 70 words is a placeholder |
| branching choices per chapter | 2 | choices that only move stats are not choices |
| consequence flags | > 0 | a choice must change what happens later |

`choices 91` on the old build was misleading: all 91 had `next`, so all 91
"branched" — into the next chapter. `consequences 0` is the honest number.
Nothing the player chose ever came back.

## Chapter schema

```jsonc
{
  "title": "The Crossroads of Grace",
  "theme": "grace",
  "location": "The Crossroads",
  "verse": "John 14:6",
  "scenes": [
    {
      "text": "150+ words. Concrete: who is here, what is at stake, what just happened.",
      "setting": "Optional second paragraph — sensory detail, not summary.",
      "speaker": "Optional name shown above the text.",
      "choices": [
        {
          "text": "What the player does — an action, not an attitude.",
          "description": "One line of consequence-in-advance.",
          "effects": { "faith": 5, "wisdom": 10, "compassion": 0 },
          "nextScene": 1,          // stay in this chapter
          // or "next": 4           // advance a chapter
          "setFlag": "read_the_key",// consequence: scenes can test this later
          "requiresFlag": "carried_the_ledger", // optional: choice only appears if set
          "cost": { "wisdom": -5 }, // giving something up is depth too
          "gift": "knowledge",
          "fruit": "patience",
          "memoryVerse": "Proverbs 9:10"
        }
      ]
    }
  ]
}
```

### Consequences

A choice earns its place when a later scene can test it:

```jsonc
{ "variant": { "flag": "refused_the_key", "text": "The librarian remembers." } }
{ "variantIf": { "flag": "read_the_key", "text": "You still have the library key." } }
```

`variant` swaps the scene's text when its flag is set. `variantIf` takes priority.
Flags persist in saves and NG+. A choice may also carry `requiresFlag` (render only
while that flag is present, and stop rendering once its own `setFlag` is taken) and
the legacy `flags: []` array (plants several flags at once). `echoes: [{ "flag": "...",
"text": "..." }]` appends a short memory line when its flag is present (additive,
unlike `variantIf`, which replaces the scene). The content linter fails if a
`requiresFlag`/`variantIf`/echo flag is never planted anywhere.

## Writing rules that were violated by the old content

1. **No throat-clearing.** "Your journey has transformed you" describes the
   player's relationship to the game. Cut it and describe the world.
2. **Names, not archetypes.** A guardian who says something is a character. A
   guardian who radiates light is a light.
3. **Consequence over accumulation.** A choice that costs something is more
   interesting than one that grants a stat.
4. **Scripture does the arguing.** Don't paraphrase what the text already says.
   Set up the question the text answers, then let the verse land.

## Honest status

The gate reports by default so it cannot be ignored, and `--enforce` is off
until the content is actually there. Turning it on before the writing exists
just produces a permanently red build and teaches everyone to ignore it.