import crypto from "crypto";

export default function HashFunction(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
