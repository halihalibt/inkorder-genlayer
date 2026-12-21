# InkOrder

[Open InkOrder](https://halihalibt.github.io/inkorder-genlayer/) · [Contract](https://explorer-studio.genlayer.com/address/0x95657947b060cBb0A2F57a7fcB395881B5896468) · [Source](contract.py) · [Receipts](evidence.json)

A design team can publish a plain-language interaction policy and let a build tool consume only the last passing button colors for that policy. Each wallet has a separate active revision for each policy digest. Reviewers can reproduce the cascade and inspect the precise pair of states that blocked a change.

## Compare two policies

Choose [responsive hover](https://github.com/halihalibt/inkorder-genlayer/blob/b1bda4b2889749e363aff9ffbe750b19ba6fcbf9/button-policy.txt) or [quiet checkout](https://github.com/halihalibt/inkorder-genlayer/blob/692fcf7e2da48466f0cf8a895bacc35f7f305fb2/quiet-button.txt). Add a disabled override, inspect the eight swatches, then connect a wallet to audit the revision. Examples one and two use identical rules. Responsive hover requires a change of ink, while quiet checkout requires stability. Example three supplies a constant color that passes the quiet policy.

## Bring a brief

Select a public GitHub policy, paste owner/repository/full-commit/filename.txt and click Load and hash. Use a 40-character lowercase commit SHA and a root-level UTF-8 text file of 1–1600 bytes. State whether colors must match or differ for each pair below. Check the content and digest before signing. A downstream integrator must pin its trusted digest and publisher address. Anyone can supply a different policy under a separate key.

Send [source path, lowercase SHA-256, rules]. Each of 2–10 rules is [selector, six-digit color with #, important boolean]. Start with button, .cta or #pay and append .cta, :hover, :focus or :disabled in any order. Selectors are limited to 60 characters. Importance, ID, class and pseudo-class counts, type and source order determine the winner for button#pay.cta. Two rankings must agree. Rule indices start at zero in records and one in the browser.

## Release gate

The leader and validators independently fetch the pinned GitHub text, check its digest and interpret the five ink relations. Hover, focus and disabled have bit values 1, 2 and 4. The pairs are [0,1], [2,3], [4,5], [4,6] and [4,7]. Exact agreement is required on the full SAME, DIFFERENT or UNKNOWN vector. Deterministic code compares actual winning colors. Missing winners or unknown requirements yield REVIEW. Violations yield BLOCKED with counterexample pairs. Only RELEASED changes active(owner, digest). Use the returned label with lookup to get the current passing rules.

This models one property, one author layer and logical state combinations. It does not certify accessibility or inspect a live page. A model can misinterpret hostile or ambiguous text. Source outages or disagreement can prevent a write. The [earlier cascade-only implementation](https://github.com/halihalibt/inkorder-genlayer/tree/43c41632e0dc5307ab31069bd4ad8591449f4e5b) has no release pointer.

## Browser

Run `npm ci`, `npm run build` and `python -m http.server 8080 -d docs`. Use an injected EIP-1193 wallet with test GEN. Pending transactions are saved locally for refresh recovery. Read examples without connecting. The browser evidence used an injected test provider with a separate test signer.

## Calls and verification

Use Stable Studionet 61999 at https://studio.genlayer.com/api. The constructor takes no arguments. Choose a fresh case-sensitive alphanumeric ASCII label of 1–32 characters per wallet and a value from [examples.json](examples.json). With a funded genlayer-js 2.2.0 client and the sender address as owner, submit the input as JSON.

```js
const address = "0x95657947b060cBb0A2F57a7fcB395881B5896468"
const fees = await client.estimateTransactionFees({
  leaderTimeunitsAllocation: 600, validatorTimeunitsAllocation: 600,
  rotations: [0], appealRounds: 0
})
const hash = await client.writeContract({
  address, functionName: "submit", args: [label, JSON.stringify(input)],
  fees, value: 0n, leaderOnly: false
})
```

The protocol deposit is separate from call value. Wait for FINALIZED with MAJORITY_AGREE and SUCCESS using eth_getTransactionByHash. ACCEPTED is provisional. A failed attempt is listed separately from successful state changes below.

```js
const raw = await client.readContract({
  address, functionName: "lookup", args: [owner, label],
  transactionHashVariant: "latest-final"
})
const record = raw ? JSON.parse(raw) : null
```

Run `python -m unittest -v` from this directory with Python 3.11+. Offline tests substitute the host and use controlled observations. The [live evidence](evidence.json) contains selected receipt fields, votes, deployment source digest and finalized readbacks. All inputs are public.

- [deploy](https://explorer-studio.genlayer.com/transactions/0x0557632b86ce0c880886161257d4c8c640d0db270014eff9766a787f5080ba8d) · SUCCESS · Deployment
- [one](https://explorer-studio.genlayer.com/transactions/0x1c608e475d4d2a7f7833fba83afdc892b37e33a48b1f213d486fb7ecba1e5387) · SUCCESS · RELEASED
- [two](https://explorer-studio.genlayer.com/transactions/0xf93d1a69eaed289acd3992f86525ff75057954e71e41fb007769b9e4ffc2bdf2) · SUCCESS · BLOCKED
- [three](https://explorer-studio.genlayer.com/transactions/0xd4f50c5863a45d2642761272b61d55768a2d110ea582b0fce0ff0eb01f3784dc) · SUCCESS · RELEASED
- [four](https://explorer-studio.genlayer.com/transactions/0x7c0ce32b05f750da2af5cf1965e78bb5d47a964021cba506fefb0f8fe80eae8f) · SUCCESS · BLOCKED
- [five](https://explorer-studio.genlayer.com/transactions/0x3d5308d49502e1020ec646f276ed904390b60bc9768b1345941315af851448a2) · SUCCESS · BLOCKED
- [r9a0a876ddc544239](https://explorer-studio.genlayer.com/transactions/0x3431a73630214872448618a1a3637b528bc5344a64b49a70a858a490c3f49547) · SUCCESS · RELEASED
