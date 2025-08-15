import { generateKeyPairSync, createPublicKey } from "crypto";
import jwt from "jsonwebtoken";

interface keyPair {
  privateKey: string;
  publicKey: string;
  keyId: string;
}

function generateKeyPairs(id: number = 1) {
  const accessKeyPair = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const refreshKeyPair = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  return {
    access: {
      privateKey: accessKeyPair.privateKey,
      publicKey: accessKeyPair.publicKey,
      keyId: `access-key-${id}`,
    },
    refresh: {
      privateKey: refreshKeyPair.privateKey,
      publicKey: refreshKeyPair.publicKey,
      keyId: `refresh-key-${id}`,
    },
  };
}

export class JWT {
    private id = 1;
    private keys = generateKeyPairs();
  private keySet = new Map([
    [
      this.keys.access.keyId,
      {
        privateKey: this.keys.access.privateKey,
        publicKey: this.keys.access.publicKey
      },
    ],
    [
      this.keys.refresh.keyId,
      {
        privateKey: this.keys.refresh.privateKey,
        publicKey: this.keys.refresh.publicKey,
      },
    ],
  ]);

  refreshKeySet(id: number)

}
