const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";

function getKey() {
    const secret = process.env.ENCRYPTION_SECRET || process.env.JWT_SECRET || "agriconnect_fallback_secret";
    return crypto.createHash("sha256").update(secret).digest();
}

function encrypt(plainText) {

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);

    const encrypted = Buffer.concat([
        cipher.update(plainText, "utf8"),
        cipher.final()
    ]);

    const authTag = cipher.getAuthTag();

    return [
        iv.toString("base64"),
        authTag.toString("base64"),
        encrypted.toString("base64")
    ].join(".");
}

function decrypt(payload) {

    if (!payload) return null;

    const [ivB64, tagB64, dataB64] = payload.split(".");

    if (!ivB64 || !tagB64 || !dataB64) return null;

    const decipher = crypto.createDecipheriv(
        ALGORITHM,
        getKey(),
        Buffer.from(ivB64, "base64")
    );

    decipher.setAuthTag(Buffer.from(tagB64, "base64"));

    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(dataB64, "base64")),
        decipher.final()
    ]);

    return decrypted.toString("utf8");
}

module.exports = { encrypt, decrypt };
