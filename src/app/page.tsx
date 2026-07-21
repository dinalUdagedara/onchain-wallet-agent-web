"use client";

import { useState } from "react";
import AddressForm from "@/components/AddressForm";
import ChatPanel from "@/components/ChatPanel";
import ActivityTimeline from "@/components/ActivityTimeline";
import { fetchWalletActivity, type WalletActivity } from "@/lib/api";

export default function Home() {
  const [address, setAddress] = useState<string | null>(null);
  const [activity, setActivity] = useState<WalletActivity | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLoadWallet(newAddress: string) {
    setAddress(newAddress);
    setActivity(null);
    setError(null);
    setLoading(true);
    try {
      const result = await fetchWalletActivity(newAddress);
      setActivity(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load wallet activity.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-6 py-10 dark:bg-black">
      <div className="flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            On-Chain Wallet Agent
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Paste an Ethereum address to see its activity and ask questions in plain English.
          </p>
        </div>

        <AddressForm onSubmit={handleLoadWallet} disabled={loading} />

        {address && (
          <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-2 lg:h-[600px]">
            <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 lg:h-full">
              <ChatPanel key={address} address={address} />
            </div>
            <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 lg:h-full">
              <ActivityTimeline activity={activity} loading={loading} error={error} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
