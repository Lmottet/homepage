# Pixel prototype (throwaway, never merged)

This prototype answered #43: what should Pixel, the owner's cat, look like and do on the Site? It is kept here as a primary source. The verdict and every decision are in #43, and the real build lives on the Site's branch.

## Run

```sh
pnpm build
node prototype/pixel/build.mjs   # round 5; pass proto-v4-silver.js or proto-v1-three-styles.js for an older round
npx http-server dist/client -p 4790 -c-1
```

Open http://localhost:4790/pixel-proto/.

- Switch variants with the purple bar, the ← → keys, or `?variant=r4|a|g`.
- Play each state from the panel.
- See every variant and pose side by side, in both themes, with `?board`.

## Rounds

1. `proto-v1-three-styles.js`: flat vector, single-line drawing and ASCII, side by side. Flat vector won, with amber eyes.
2. The standing pose was redrawn with the lying pose's head.
3. A lateral-sequence walk with two-segment legs, cosier proportions and bigger eyes.
4. `proto-v4-silver.js`: fur palettes and sizes. Silver tabby won, as the closest to the owner's photos, at 90%.
5. `proto.js`:
   - `r4`: the round-4 baseline;
   - `a`: flat vector, refined (**picked**);
   - `g`: Ghibli-esque.

The walk to the other end and the bite of a nearby word were cut, because they did not look good enough for production.
