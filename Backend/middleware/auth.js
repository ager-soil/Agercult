const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success:false, message:"Missing or invalid authorization token" });

    jwt.verify(token, process.env.JWT_SECRET, { algorithms:["HS256"] }, (err, payload) => {
        if (err || !payload || !Number.isInteger(payload.id)) {
            return res.status(401).json({ success:false, message:"Session expired, please log in again" });
        }
        req.user = payload;
        next();
    });
}
module.exports = authenticateToken;
