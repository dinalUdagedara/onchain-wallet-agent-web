const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type Holding = {
  contract_address: string | null;
  symbol: string | null;
  balance: number;
  is_native: boolean;
};

export type TokenTransfer = {
  tx_hash: string;
  timestamp: string | null;
  from_address: string;
  to_address: string;
  category: "external" | "internal" | "erc20" | "erc721" | "erc1155";
  asset: string | null;
  contract_address: string | null;
  token_id: string | null;
  value: number | null;
};

export type WalletActivity = {
  address: string;
  native_balance_eth: number;
  holdings: Holding[];
  transfers: TokenTransfer[];
  fetched_at: string;
};

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body.detail ?? response.statusText;
  } catch {
    return response.statusText;
  }
}

export async function fetchWalletActivity(address: string): Promise<WalletActivity> {
  const response = await fetch(`${API_BASE_URL}/wallet/${address}/activity`);
  if (!response.ok) {
    throw new Error(await parseErrorDetail(response));
  }
  return response.json();
}

export async function askWallet(address: string, question: string): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/wallet/${address}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!response.ok) {
    throw new Error(await parseErrorDetail(response));
  }
  const body = await response.json();
  return body.answer as string;
}

export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}
