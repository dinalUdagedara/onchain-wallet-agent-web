"use client";

import { useState } from "react";
import { isValidAddress } from "@/lib/api";

type Props = {
  onSubmit: (address: string) => void;
  disabled?: boolean;
};

export default function AddressForm({ onSubmit, disabled }: Props) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);

  const valid = isValidAddress(value.trim());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (valid) {
      onSubmit(value.trim());
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="0x… wallet address"
          spellCheck={false}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 font-mono text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <button
          type="submit"
          disabled={disabled}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Load wallet
        </button>
      </div>
      {touched && !valid && value.length > 0 && (
        <p className="text-sm text-red-600 dark:text-red-400">
          Enter a valid Ethereum address (0x followed by 40 hex characters).
        </p>
      )}
    </form>
  );
}
