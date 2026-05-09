const https = require("https");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = require("./app");
const { logger } = require("./utils/logger");

const PORT = process.env.PORT || 4000;
const USE_HTTPS = process.env.USE_HTTPS === "true";

if (USE_HTTPS) {
  const options = {
    key: fs.readFileSync(process.env.HTTPS_KEY_PATH || path.join(__dirname, "..", "certs", "key.pem")),
    cert: fs.readFileSync(process.env.HTTPS_CERT_PATH || path.join(__dirname, "..", "certs", "cert.pem")),
  };
  https.createServer(options, app).listen(PORT, () =>
    logger.info(`HTTPS server running on port ${PORT}`)
  );
} else {
  app.listen(PORT, () => logger.info(`HTTP server running on port ${PORT}`));
}
