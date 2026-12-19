# InkOrder

[Open InkOrder](https://halihalibt.github.io/inkorder-genlayer/) · [Studionet contract](https://explorer-studio.genlayer.com/address/0xA9F93a1C8913b4DAF59A5045626B6531Dcb75b11) · [Source](contract.py) · [Receipts and readbacks](evidence.json)

A design system maintainer can publish a reproducible color precedence audit for button#pay.cta. A reviewer can see exactly which rule never wins, even if the submitted screenshot shows only the default state.

Edit two to ten rows in source order, inspect the eight swatches and link a signing wallet to publish. Each row is [selector, six-digit hex color with #, important boolean]. Start with button, .cta or #pay and append zero or more .cta, :hover, :focus or :disabled terms. Repeated terms increase specificity. The selector limit is 60 characters.

The leader ranks matching declarations by importance, ID count, class and pseudo-class count, type and source order. Validators independently split the selector and compute a bounded integer priority. Consensus covers all winners and the unused set. State index bits are hover 1, focus 2 and disabled 4. Indices in the record start at zero, while the UI starts at 01. A winner of -1 means no local declaration. These are logical states, including combinations a browser may never enter. Only one author layer and one property are modeled. No inline styles, transitions, inheritance resolution or arbitrary CSS parsing.

## Integration

Deploy with no constructor arguments or use the address above on Stable Studionet, chain 61999, RPC https://studio.genlayer.com/api. The signing address owns a case-sensitive label of 1–32 ASCII letters or digits. Each pair is write-once. Use a fresh label for revisions. Reads are public and return an empty string for missing records.

With a funded Studionet signer on a genlayer-js 2.2.0 client, use a value from [examples.json](examples.json) as input.

```js
const address = "0xA9F93a1C8913b4DAF59A5045626B6531Dcb75b11"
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

- [deploy](https://explorer-studio.genlayer.com/transactions/0xc5013ef0c4fda744d9a040d6f77c8a51e6d906d4a9d4919c72082a2d95c81f08) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [one](https://explorer-studio.genlayer.com/transactions/0xfc7247b5ef3dc2c9e06a86fec7e18092aec9e7efca1b0f378ae49a04b81a0863) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [two](https://explorer-studio.genlayer.com/transactions/0xd8cb770312547e0c5d7f9b3fcc52ce3bdd9a20569fcc0dbd6f4cdd795760ca83) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [three](https://explorer-studio.genlayer.com/transactions/0x04aec425cef3700ca18f182fd4443f8d934923b50a6f312cd54be30446dd3513) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [four](https://explorer-studio.genlayer.com/transactions/0x1a73a9b24b284e0d4a6c1b6d2e249b9149c91007d48a53ce3f903ae9d16e2abb) · FINALIZED / SUCCESS / MAJORITY_AGREE
- [rafa952ba8f72476a](https://explorer-studio.genlayer.com/transactions/0x98fe62c55a95c6aaafeae998a461ef9bae5e0133b4aea9adb129c26b50d1d432) · FINALIZED / SUCCESS / MAJORITY_AGREE

## Selector order

Example four checks class terms following pseudo-classes. The earlier [deployment and evidence](https://github.com/halihalibt/inkorder-genlayer/blob/b4ebe97113a058615ab9ec4e5c4f6e14296a213f/evidence.json) remain readable. Its validator could reject valid selectors such as .cta:hover.cta because it parsed the trailing class as part of the state name. The current validator separates state matching from class counting. Use the current address for new records.
