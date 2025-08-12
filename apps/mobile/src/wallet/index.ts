
import { Keypair, PublicKey, VersionedTransaction } from "@solana/web3.js";
import * as SecureStore from "expo-secure-store";
import bs58 from "bs58";

const KEY = "betvanta/device-key";

export type WalletAdapter = {
  name: string;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  getPublicKey: () => Promise<PublicKey>;
  signMessage: (msg: Uint8Array) => Promise<Uint8Array>;
  signTransaction: (tx: VersionedTransaction) => Promise<VersionedTransaction>;
};

async function getOrCreateDeviceKey(): Promise<Keypair> {
  const existing = await SecureStore.getItemAsync(KEY);
  if (existing) {
    const secret = bs58.decode(existing);
    return Keypair.fromSecretKey(secret);
  }
  const kp = Keypair.generate();
  await SecureStore.setItemAsync(KEY, bs58.encode(kp.secretKey), {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY
  });
  return kp;
}

const EmbeddedDeviceAdapter: WalletAdapter = {
  name: "embedded-device",
  async connect() {
    await getOrCreateDeviceKey();
  },
  async disconnect() {
    // no-op for device key; could implement a wipe flow if needed
  },
  async getPublicKey() {
    const kp = await getOrCreateDeviceKey();
    return kp.publicKey;
  },
  async signMessage(msg: Uint8Array) {
    const kp = await getOrCreateDeviceKey();
    const signature = kp.sign(msg);
    return signature;
  },
  async signTransaction(tx: VersionedTransaction) {
    const kp = await getOrCreateDeviceKey();
    tx.sign([kp]);
    return tx;
  }
};

const DynamicEnvId = process.env.EXPO_PUBLIC_DYNAMIC_ENV_ID;

const DynamicAdapter: WalletAdapter = {
  name: "dynamic",
  async connect() {
    if (!DynamicEnvId) {
      throw new Error("Missing EXPO_PUBLIC_DYNAMIC_ENV_ID. Wire Dynamic embedded wallet here.");
    }
    // TODO: Implement Dynamic embedded wallet SDK wiring here
    throw new Error("Dynamic wallet not implemented. Wire Dynamic embedded wallet here.");
  },
  async disconnect() {
    // TODO: Implement disconnect for Dynamic wallet
    throw new Error("Dynamic wallet not implemented. Wire Dynamic embedded wallet here.");
  },
  async getPublicKey() {
    // TODO: Implement getPublicKey for Dynamic wallet
    throw new Error("Dynamic wallet not implemented. Wire Dynamic embedded wallet here.");
  },
  async signMessage(_msg: Uint8Array) {
    throw new Error("Dynamic wallet not implemented. Wire Dynamic embedded wallet here.");
  },
  async signTransaction(_tx: VersionedTransaction) {
    throw new Error("Dynamic wallet not implemented. Wire Dynamic embedded wallet here.");
  }
};

export const wallet: WalletAdapter = DynamicEnvId ? DynamicAdapter : EmbeddedDeviceAdapter;
