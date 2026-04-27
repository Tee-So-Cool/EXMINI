import { PackageRecord } from "./types";

export function bubbleSortByAmount(
  items: PackageRecord[],
  direction: "asc" | "desc",
): PackageRecord[] {
  const sorted = [...items];

  for (let i = 0; i < sorted.length - 1; i += 1) {
    for (let j = 0; j < sorted.length - i - 1; j += 1) {
      const shouldSwap =
        direction === "asc"
          ? sorted[j].amount > sorted[j + 1].amount
          : sorted[j].amount < sorted[j + 1].amount;

      if (shouldSwap) {
        [sorted[j], sorted[j + 1]] = [sorted[j + 1], sorted[j]];
      }
    }
  }

  return sorted;
}
