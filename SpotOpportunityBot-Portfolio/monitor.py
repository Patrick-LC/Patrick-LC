"""Independent example using synthetic observations only. No live data or orders."""
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path
import csv
import math


@dataclass(frozen=True)
class Snapshot:
    symbol: str
    time: datetime
    cap: float
    oi: float
    price: float
    reference: float | None
    series: str

    def __post_init__(self):
        if not self.symbol.strip() or self.time.utcoffset() != timedelta(0):
            raise ValueError("symbol and UTC timestamp required")
        if not all(math.isfinite(x) and x > 0 for x in (self.cap, self.oi, self.price)):
            raise ValueError("positive finite USD fields required")
        if self.reference is not None:
            if not self.series.strip() or not math.isfinite(self.reference) or self.reference <= 0:
                raise ValueError("invalid reference")


def read_samples():
    with Path(__file__).with_name("snapshots.csv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            yield Snapshot(r["symbol"], datetime.fromisoformat(r["asof_utc"]),
                           float(r["market_cap_usd"]), float(r["open_interest_usd"]),
                           float(r["price_usd"]),
                           float(r["reference_price_usd"]) if r["reference_price_usd"] else None,
                           r["reference_series"])


def percent(current, base):
    return 100 * (current / base - 1)


def compare(before, after):
    if before.symbol != after.symbol or after.time - before.time != timedelta(hours=1):
        raise ValueError("expected one symbol and adjacent hourly observations")
    cap_change = percent(after.cap, before.cap)
    oi_change = percent(after.oi, before.oi)
    same_series = (before.reference is not None and after.reference is not None
                   and before.series == after.series)
    return {
        "symbol": after.symbol,
        "cap_change_pct": cap_change,
        "oi_change_pct": oi_change,
        "reference_change_pct": percent(after.reference, before.reference) if same_series else None,
        "price_gap_pct": percent(after.price, after.reference) if after.reference is not None else None,
        "watch": cap_change > 0 and oi_change > 0,
    }


def replay(rows):
    previous = {}
    for current in rows:
        if current.symbol in previous:
            yield compare(previous[current.symbol], current)
        previous[current.symbol] = current


def fmt(x):
    return "N/A" if x is None else f"{x:+.2f}%"


if __name__ == "__main__":
    print("Synthetic hourly observations")
    for x in replay(read_samples()):
        values = [fmt(x[k]) for k in ("cap_change_pct", "oi_change_pct",
                                      "reference_change_pct", "price_gap_pct")]
        print(x["symbol"], *values, "WATCH" if x["watch"] else "SKIP")
