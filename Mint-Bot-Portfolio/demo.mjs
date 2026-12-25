import {reconcile} from "./reconcile.mjs";

for (const mode of ["public", "signed"]) {
  const plan = {mode, batch: "example", wallets: ["A", "B", "C"]};
  const accepts = plan.wallets.map(wallet => ({
    mode, batch: plan.batch, wallet, request: "request-" + wallet, kind: "accepted"
  }));
  const proofs = accepts.map(row => ({...row, kind: "verified", proof: "item-" + row.wallet}));
  const partial = [...accepts, proofs[0], proofs[1], proofs[1]];
  console.log(mode, "duplicate replay", reconcile(plan, partial));
  console.log(mode, "last proof", reconcile(plan, [...partial, proofs[2]]));
}
