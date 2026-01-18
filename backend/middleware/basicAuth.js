function requireBasicAuth(req, res, next) {
  const expectedUser = process.env.BASIC_USER || "admin";
  const expectedPass = process.env.BASIC_PASSWORD || "admin";
  const header = req.headers.authorization || "";

  if (!header.startsWith("Basic ")) {
    res.set("WWW-Authenticate", "Basic");
    return res.status(401).json({ error: "Authentication required" });
  }

  const encoded = header.slice(6).trim();
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const [user, pass] = decoded.split(":");

  if (user !== expectedUser || pass !== expectedPass) {
    res.set("WWW-Authenticate", "Basic");
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return next();
}

module.exports = { requireBasicAuth };
