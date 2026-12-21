import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
const address = "0x95657947b060cBb0A2F57a7fcB395881B5896468",
  rpc = "https://studio.genlayer.com/api",
  explorer = "https://explorer-studio.genlayer.com/",
  key = "track" + address,
  client = createClient({ chain: studionet });
const el = (id) => document.getElementById(id),
  say = (m) => (el("notice").textContent = m);
const p = window.ethereum || window.okxwallet;
let user = "",
  busy = false;
function update() {
  el("send").disabled = busy || !user || !payload();
  el("wallet").textContent = user
    ? user.slice(0, 6) + "…" + user.slice(-4) + " ×"
    : el("wallet").dataset.title;
}
el("contract").href = explorer + "address/" + address;
el("wallet").onclick = async () => {
  try {
    if (user) {
      user = "";
      update();
      return;
    }
    if (!p) throw Error("Open in a browser with an injected EVM wallet.");
    const [a] = await p.request({ method: "eth_requestAccounts" });
    if (Number(await p.request({ method: "eth_chainId" })) !== 61999) {
      try {
        await p.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0xf22f" }],
        });
      } catch (e) {
        if (e.code !== 4902) throw e;
        await p.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0xf22f",
              chainName: "GenLayer Studionet",
              rpcUrls: [rpc],
              nativeCurrency: { name: "GEN", symbol: "GEN", decimals: 18 },
            },
          ],
        });
      }
    }
    if (Number(await p.request({ method: "eth_chainId" })) !== 61999)
      throw Error("Switch to Studionet 61999.");
    user = a;
    update();
  } catch (e) {
    say(e.message);
  }
};
for (const event of ["accountsChanged", "chainChanged", "disconnect"])
  p?.on?.(event, () => {
    user = "";
    update();
  });
async function read(owner, label) {
  const raw = await client.readContract({
    address,
    functionName: "lookup",
    args: [owner, label],
    transactionHashVariant: "latest-final",
  });
  if (!raw) throw Error("Record unavailable in finalized state.");
  const v = JSON.parse(raw);
  if (v.owner !== owner.toLowerCase() || v.label !== label)
    throw Error("Identity mismatch");
  return v;
}
function show(v) {
  explain(v);
  el("record").textContent = JSON.stringify(v, null, 2);
  el("result").open = true;
}
el("sample").onclick = async () => {
  try {
    show(
      await read(
        "0x4f05720358643Dfa19B157FeA5743Bbef60A3bd4",
        el("case").value,
      ),
    );
  } catch (e) {
    say(e.message);
  }
};
async function track(t) {
  busy = true;
  update();
  el("tx").href = explorer + "transactions/" + t.hash;
  el("tx").textContent = "Transaction ↗";
  for (let i = 0; i < 100; i++) {
    try {
      const response = await fetch(rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_getTransactionByHash",
          params: [t.hash],
        }),
        signal: AbortSignal.timeout(15000),
      });
      const { result: r } = await response.json();
      if (!r) throw Error("No receipt yet");
      say(t.label + " · " + r.status);
      if (
        ["CANCELED", "UNDETERMINED", "REJECTED", "FAILED"].includes(r.status)
      ) {
        break;
      }
      if (r.status === "FINALIZED") {
        const outcome = r.consensus_data?.leader_receipt?.[0]?.execution_result;
        if (
          r.result_name !== "MAJORITY_AGREE" ||
          outcome !== "SUCCESS" ||
          r.leader_only !== false
        ) {
          say(
            "FINALIZED · " + r.result_name + " · " + (outcome || "unverified"),
          );
          break;
        }
        const v = await read(t.owner, t.label);
        if (JSON.stringify(v.input) !== JSON.stringify(t.input))
          throw Error("Input mismatch");
        show(v);
        say("FINALIZED · SUCCESS · MAJORITY_AGREE · Read verified");
        break;
      }
    } catch (e) {
      say(e.message + " · Retrying");
    }
    if (i === 99) {
      say("Still unverified. Refresh to resume.");
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  localStorage.removeItem(key);
  busy = false;
  update();
}
el("send").onclick = async () => {
  const input = structuredClone(payload()),
    owner = user,
    label = "r" + crypto.randomUUID().replaceAll("-", "").slice(0, 16);
  if (!input || busy || !owner) return;
  busy = true;
  update();
  say("Checking protocol fee…");
  try {
    const fees = await client.estimateTransactionFees({
      leaderTimeunitsAllocation: 600,
      validatorTimeunitsAllocation: 600,
      rotations: [0],
      appealRounds: 0,
    });
    if (fees.feeValue > 30000000000000000n || owner !== user)
      throw Error("Fee cap or wallet changed");
    say("Confirm in wallet · " + Number(fees.feeValue) / 1e18 + " GEN deposit");
    const provider = {
      request: async (request) => {
        if (request.method === "eth_sendTransaction") {
          if (
            user !== owner ||
            Number(await p.request({ method: "eth_chainId" })) !== 61999
          )
            throw Error("Wallet changed");
          const hash = await p.request(request);
          localStorage.setItem(
            key,
            JSON.stringify({ owner, label, input, hash }),
          );
          return hash;
        }
        return p.request(request);
      },
    };
    const hash = await createClient({
      chain: studionet,
      account: owner,
      provider,
    }).writeContract({
      address,
      functionName: "submit",
      args: [label, JSON.stringify(input)],
      leaderOnly: false,
      value: 0n,
      fees,
    });
    const t = { owner, label, input, hash };
    localStorage.setItem(key, JSON.stringify(t));
    track(t);
  } catch (e) {
    if (localStorage.getItem(key)) {
      track(JSON.parse(localStorage.getItem(key)));
      return;
    }
    say(e.shortMessage || e.message);
    busy = false;
    update();
  }
};
let rules = [
    ["button", "#323c44", false],
    [".cta:hover", "#ee5c33", false],
    [".cta:focus.cta", "#3638bc", true],
  ],
  valid = true;

const policies = {
  one: [
    "halihalibt/inkorder-genlayer/b1bda4b2889749e363aff9ffbe750b19ba6fcbf9/button-policy.txt",
    "59d01ef6dc01d694c26a4adf07534a6ee194ec66f983b3085bb17ca9841d5b5c",
    "Payment button color contract, edition 1\nA resting button should change ink when the pointer moves over it.\nKeyboard focus must keep the same ink whether or not the pointer hovers.\nWhenever payment is unavailable, hover and focus must leave its disabled ink untouched.\n",
  ],
  two: [
    "halihalibt/inkorder-genlayer/692fcf7e2da48466f0cf8a895bacc35f7f305fb2/quiet-button.txt",
    "4b67bdde1f56fe86c4d3f969cc68b972d71b37bad77124525f8f4aeaffd0b229",
    "Quiet checkout, edition 1\nMoving a pointer over a resting payment button must preserve its ink color.\nA keyboard-focused button must also retain its ink color on hover.\nAn unavailable button must keep its disabled ink when hovered, focused, or both.\n",
  ],
};
let selected = policies.one;
function choose() {
  const id = el("policy").value;
  selected = policies[id] || null;
  el("custom").hidden = id !== "custom";
  el("source").hidden = !selected;
  if (selected)
    el("source").href = "https://raw.githubusercontent.com/" + selected[0];
  el("terms").textContent = selected
    ? selected[2]
    : "Select a short public plain-text brief for the five state pairs.";
  el("digest").textContent = selected ? "SHA-256 · " + selected[1] : "";
  update();
}
el("policy").onchange = choose;
el("path").oninput = choose;
el("fetch").onclick = async () => {
  const path = el("path").value.trim();
  try {
    if (
      !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,80}\/[a-f0-9]{40}\/[a-zA-Z0-9][a-zA-Z0-9_-]{0,60}\.txt$/.test(
        path,
      )
    )
      throw Error("Use owner/repository/full-commit/filename.txt");
    const url = "https://raw.githubusercontent.com/" + path;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw Error("Source unavailable");
    const raw = await response.arrayBuffer();
    if (!raw.byteLength || raw.byteLength > 1600)
      throw Error("Policy must contain 1–1600 bytes");
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", raw)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    if (el("policy").value !== "custom" || path !== el("path").value.trim())
      return;
    const terms = new TextDecoder("utf-8", { fatal: true }).decode(raw);
    selected = [path, hash, terms];
    el("terms").textContent = terms;
    el("digest").textContent = "SHA-256 · " + hash;
    el("source").hidden = false;
    el("source").href = url;
    update();
  } catch (e) {
    el("terms").textContent = e.message;
  }
};
function payload() {
  return valid && selected ? [selected[0], selected[1], rules] : null;
}
function editor() {
  el("rules").replaceChildren();
  rules.forEach((r, i) => {
    const line = document.createElement("div");
    line.innerHTML =
      "<span>0" +
      (i + 1) +
      '</span><input aria-label="Selector" maxlength="60"><input type=color aria-label="Color"><label><input type=checkbox> !important</label><button aria-label="Remove">×</button>';
    const [s, c, f] = line.querySelectorAll("input");
    s.value = r[0];
    c.value = r[1];
    f.checked = r[2];
    line.oninput = () => {
      rules[i] = [s.value, c.value, f.checked];
      paint();
    };
    line.querySelector("button").disabled = rules.length < 3;
    line.querySelector("button").onclick = () => {
      rules.splice(i, 1);
      editor();
    };
    el("rules").append(line);
  });
  el("add").disabled = rules.length >= 10;
  paint();
}
function paint() {
  valid = rules.every(
    ([s]) =>
      /^(button|#pay|\.cta)(\.cta|:hover|:focus|:disabled)*$/.test(s) &&
      s.length <= 60,
  );
  update();
  el("samples").replaceChildren();
  if (!valid) {
    el("summary").textContent = "Check selector syntax below.";
    return;
  }
  const used = new Set();
  for (let i = 0; i < 8; i++) {
    const flags = ["hover", "focus", "disabled"].filter((_, j) => i & (1 << j));
    let best = -1,
      idx = -1;
    rules.forEach(([s, c, f], j) => {
      if (
        !s
          .replaceAll(".cta", "")
          .split(":")
          .slice(1)
          .every((x) => flags.includes(x))
      )
        return;
      const score =
        Number(f) * 10000 +
        Number(s.startsWith("#")) * 1000 +
        (s.split(/[.:]/).length - 1) * 10 +
        Number(s.startsWith("button"));
      if (score >= best) {
        idx = j;
        best = score;
      }
    });
    used.add(idx);
    const tile = document.createElement("article");
    tile.innerHTML =
      "<i></i><small>" +
      (flags.join(" + ") || "rest") +
      "</small><strong>" +
      (idx < 0 ? "Inherited" : "0" + (idx + 1) + " / " + rules[idx][1]) +
      "</strong>";
    tile.firstChild.style.background = rules[idx]?.[1] || "transparent";
    el("samples").append(tile);
  }
  const dead = rules
    .map((_, i) => (used.has(i) ? "" : "0" + (i + 1)))
    .filter(Boolean);
  el("summary").textContent = dead.length
    ? "Never wins · " + dead.join(", ")
    : "Every rule wins at least once";
}
el("add").onclick = () => {
  rules.push(["#pay:disabled", "#168156", true]);
  editor();
};
choose();
editor();
if (localStorage.getItem(key)) track(JSON.parse(localStorage.getItem(key)));

function explain(v) {
  const names = [
    "Rest",
    "Hover",
    "Focus",
    "Hover + Focus",
    "Disabled",
    "Disabled + Hover",
    "Disabled + Focus",
    "Disabled + Hover + Focus",
  ];
  const box = el("verdict");
  box.hidden = false;
  box.textContent = [
    v.proof.status + " · " + v.label,
    v.input[0],
    "Active revision after this audit · " + (v.proof.active || "none"),
    ...v.proof.defects.map(
      ([a, b, rule]) => names[a] + " / " + names[b] + " · expected " + rule,
    ),
  ].join("\n");
}
