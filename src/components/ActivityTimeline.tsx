import type { TokenTransfer, WalletActivity } from "@/lib/api";

type Props = {
  activity: WalletActivity | null;
  loading: boolean;
  error: string | null;
};

function formatBalance(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 2 }).format(
      value
    );
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function formatTimestamp(timestamp: string | null): string {
  if (!timestamp) return "unknown time";
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function describeTransfer(transfer: TokenTransfer, walletAddress: string): string {
  const isOutgoing = transfer.from_address.toLowerCase() === walletAddress.toLowerCase();
  const direction = isOutgoing ? "Sent" : "Received";
  const asset = transfer.asset ?? "asset";
  if (transfer.category === "erc721" || transfer.category === "erc1155") {
    return `${direction} NFT ${asset}${transfer.token_id ? ` #${transfer.token_id}` : ""}`;
  }
  const value = transfer.value !== null ? formatBalance(transfer.value) : "?";
  return `${direction} ${value} ${asset}`;
}

export default function ActivityTimeline({ activity, loading, error }: Props) {
  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
        Loading wallet activity…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-red-600 dark:text-red-400">
        {error}
      </div>
    );
  }

  if (!activity) {
    return null;
  }

  const topHoldings = [...activity.holdings]
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 6);

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto">
      <div>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Top holdings
        </h2>
        <ul className="flex flex-wrap gap-2">
          {topHoldings.map((holding, i) => (
            <li
              key={holding.contract_address ?? `native-${i}`}
              className="max-w-[220px] truncate rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
              title={`${holding.balance} ${holding.is_native ? "ETH" : holding.symbol || ""}`}
            >
              {holding.is_native ? "ETH" : holding.symbol || "—"}: {formatBalance(holding.balance)}
            </li>
          ))}
        </ul>
      </div>

      <div className="min-h-0 flex-1">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Recent activity
        </h2>
        {activity.transfers.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No recorded transfers.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {activity.transfers.slice(0, 30).map((transfer, i) => (
              <li
                key={`${transfer.tx_hash}-${i}`}
                className="flex items-baseline justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800"
              >
                <span className="text-zinc-800 dark:text-zinc-200">
                  {describeTransfer(transfer, activity.address)}
                </span>
                <span className="shrink-0 text-xs text-zinc-400">
                  {formatTimestamp(transfer.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
