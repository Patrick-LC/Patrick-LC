// Synthetic, in-memory reconciliation. No wallet access or network calls.
const validId = (x) => typeof x === "string" && x.trim().length > 0;

export function reconcile(plan, events) {
  if (!["public", "signed"].includes(plan.mode) || !validId(plan.batch)) {
    throw new Error("invalid batch");
  }
  const ledger = new Map(plan.wallets.map((name) => [name, {state: "waiting"}]));
  if (ledger.size === 0 || ledger.size !== plan.wallets.length || !plan.wallets.every(validId)) {
    throw new Error("invalid or duplicate wallet");
  }
  const usedProofs = new Set();
  for (const event of events) {
    const {mode, batch, wallet, kind, request, proof} = event;
    if (mode !== plan.mode || batch !== plan.batch || !ledger.has(wallet)) {
      throw new Error("event outside batch");
    }
    const entry = ledger.get(wallet);
    if (!validId(request) || (entry.request && entry.request !== request)) {
      throw new Error("missing or conflicting request");
    }
    if (kind === "accepted") {
      if (entry.state === "waiting") {
        entry.state = "pending";
        entry.request = request;
      }
      continue;
    }
    if (kind !== "verified" || entry.state === "waiting" || !validId(proof)) {
      throw new Error("unexpected or incomplete proof");
    }
    if (entry.state === "verified") {
      if (entry.proof !== proof) throw new Error("conflicting proof");
      continue;
    }
    if (usedProofs.has(proof)) throw new Error("proof already assigned");
    usedProofs.add(proof);
    entry.state = "verified";
    entry.proof = proof;
  }
  const count = (state) => [...ledger.values()].filter(row => row.state === state).length;
  return {expected: ledger.size, waiting: count("waiting"), pending: count("pending"),
          verified: count("verified"), complete: count("verified") === ledger.size};
}
