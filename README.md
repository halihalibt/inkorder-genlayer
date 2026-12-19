# InkOrder

[Open InkOrder](https://halihalibt.github.io/inkorder-genlayer/) · [Studionet contract](https://explorer-studio.genlayer.com/address/0x0f7396341FE62934BA8A9DD4686b3fdccC20E6Ea) · [Source](contract.py) · [Receipts and readbacks](evidence.json)

A design system maintainer can publish a reproducible color precedence audit for button#pay.cta. A reviewer can see exactly which rule never wins, even if the submitted screenshot shows only the default state.

Edit two to ten rows in source order, inspect the eight swatches and link a signing wallet to publish. Each row is [selector, six-digit hex color with #, important boolean]. Start with button, .cta or #pay and append zero or more .cta, :hover, :focus or :disabled terms. Repeated terms increase specificity. The selector limit is 60 characters.

The leader ranks matching declarations by importance, ID count, class and pseudo-class count, type and source order. Validators independently split the selector and compute a bounded integer priority. Consensus covers all winners and the unused set. State index bits are hover 1, focus 2 and disabled 4. Indices in the record start at zero, while the UI starts at 01. A winner of -1 means no local declaration. These are logical states, including combinations a browser may never enter. Only one author layer and one property are modeled. No inline styles, transitions, inheritance resolution or arbitrary CSS parsing.

## Integration

Deploy with no constructor arguments or use the address above on Stable Studionet, chain 61999, RPC https://studio.genlayer.com/api. The signing address owns a case-sensitive label of 1–32 ASCII letters or digits. Each pair is write-once. Use a fresh label for revisions. Reads are public and return an empty string for missing records.

With a funded Studionet signer on a genlayer-js 2.2.0 client, use a value from [examples.json](examples.json) as input.

```js
const address = "0x0f7396341FE62934BA8A9DD4686b3fdccC20E6Ea"
const fees = await client.estimateTransactionFees({
  leaderTimeunitsAllocation: 600, validatorTimeunitsAllocation: 600,
  rotations: [0], appealRounds: 0
})
const hash = await client.writeContract({
  address, functionName: "submit", args: [label, JSON.stringify(input)],
  value: 0n, leaderOnly: false, fees
})
```

Wait for FINALIZED with MAJORITY_AGREE and SUCCESS before consuming the record. ACCEPTED is provisional. The protocol deposit is separate from the zero call value.

```js
const raw = await client.readContract({
  address, functionName: "lookup", args: [owner, label],
  transactionHashVariant: "latest-final"
})
const record = raw ? JSON.parse(raw) : null
```

The proof is deterministic. GenLayer runs a custom leader and validator comparison over the submitted input without an external data feed or model. A failed check creates no record. The network provides shared execution and ordered public storage. The arithmetic can also be reproduced offline.

## Browser

Run `npm ci`, `npm run build` and `python -m http.server 8080 -d docs`. Connect an injected EIP-1193 wallet with test GEN. A pending transaction is tracked in local storage on this device. Refresh to resume polling. Disconnecting clears the local wallet selection only. The public examples can be read without signing.

## Verification

Run `python -m unittest -v` with Python 3.11+ from this directory. The offline host adapter exercises the real callback, forged outputs, replay protection and invalid input. The evidence file contains selected RPC fields, including the actual votes, source SHA-256 and finalized records. Inspect each transaction using the links below or query eth_getTransactionByHash.

- [deploy](https://explorer-studio.genlayer.com/transactions/0xee08e19de096a67e9bc147962bbd13f8fad3de5f188f18426b3479a75e2b218c) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [one](https://explorer-studio.genlayer.com/transactions/0x512f9a6b68fdbe203bbd559da068bbc8137a99eba81a53edf866bc617e818245) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [two](https://explorer-studio.genlayer.com/transactions/0x4ce3eabc0392d77999fb45d20b13df26a01d5cbbf5a733c8fb1fe67147ce3a35) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [three](https://explorer-studio.genlayer.com/transactions/0xddbeb999cb4d54c5e39e0a8156147f0dad056372d23a787ce3e192b7f7e8d4c6) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [r970fc08019bc4854](https://explorer-studio.genlayer.com/transactions/0x6d733a0af9ae184687cf001eb338ef0c47b43f9e439e2af2679b9ca50802f4b4) · FINALIZED / SUCCESS / MAJORITY_AGREE
