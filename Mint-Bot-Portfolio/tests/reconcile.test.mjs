import {test} from "node:test";
import assert from "node:assert/strict";
import {reconcile} from "../reconcile.mjs";

const plan = {mode: "public", batch: "beta", wallets: ["A", "B"]};
const a = {mode: "public", batch: "beta", wallet: "A", request: "one", kind: "accepted"};
const b = {...a, wallet: "B", request: "two"};
const x = {...a, kind: "verified", proof: "x"};
const y = {...b, kind: "verified", proof: "y"};

test("accepted requests alone do not confirm ownership", () => {
  assert.deepEqual(reconcile(plan, [a]), {expected: 2, waiting: 1, pending: 1, verified: 0, complete: false});
});

test("a repeated proof cannot conceal a missing wallet", () => {
  const result = reconcile(plan, [a, b, x, x, a]);
  assert.equal(result.complete, false);
  assert.equal(result.verified, 1);
  assert.equal(result.pending, 1);
});

test("both public and signed batches need a unique proof per wallet", () => {
  for (const mode of ["public", "signed"]) {
    const result = reconcile({...plan, mode}, [b, a, y, x].map(r => ({...r, mode})));
    assert.equal(result.verified, 2);
    assert.equal(result.complete, true);
  }
});

test("reject a proof already counted for another wallet", () => {
  assert.throws(() => reconcile(plan, [a, b, x, {...y, proof: x.proof}]), /already assigned/);
});

test("reject orphan and incomplete confirmations", () => {
  assert.throws(() => reconcile(plan, [x]), /incomplete/);
  assert.throws(() => reconcile(plan, [a, {...x, proof: ""}]), /incomplete/);
});

test("different batch, wallet or mode cannot enter the ledger", () => {
  for (const patch of [{batch: "other"}, {wallet: "D"}, {mode: "signed"}]) {
    assert.throws(() => reconcile(plan, [{...a, ...patch}]), /outside batch/);
  }
});

test("reject conflicting proof and request", () => {
  assert.throws(() => reconcile(plan, [a, x, {...x, proof: "other"}]), /conflicting proof/);
  assert.throws(() => reconcile(plan, [a, {...x, request: "other"}]), /conflicting request/);
});

test("empty or duplicate wallet lists cannot pass", () => {
  for (const wallets of [[], ["A", "A"]]) {
    assert.throws(() => reconcile({...plan, wallets}, []), /invalid or duplicate/);
  }
});
