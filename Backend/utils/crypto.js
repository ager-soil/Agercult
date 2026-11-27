const crypto = require("crypto");
const ALGORITHM = "aes-256-gcm";

function getKey() {
    const secret = process.env.ENCRYPTION_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32) throw new Error("ENCRYPTION_SECRET must be configured with at least 32 bytes.");
    return crypto.createHash("sha256").update(secret).digest();
}
function encrypt(plainText) {
    if (typeof plainText !== "string") throw new TypeError("Secret must be a string.");
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(plainText,"utf8"),cipher.final()]);
    return [iv.toString("base64"),cipher.getAuthTag().toString("base64"),encrypted.toString("base64")].join(".");
}
function decrypt(payload) {
    if (!payload) return null;
    try {
        const parts = payload.split(".");
        if (parts.length !== 3) return null;
        const [ivB64,tagB64,dataB64] = parts;
        const iv=Buffer.from(ivB64,"base64"), tag=Buffer.from(tagB64,"base64");
        if (iv.length!==12 || tag.length!==16) return null;
        const decipher=crypto.createDecipheriv(ALGORITHM,getKey(),iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(Buffer.from(dataB64,"base64")),decipher.final()]).toString("utf8");
    } catch { return null; }
}
module.exports={encrypt,decrypt};
