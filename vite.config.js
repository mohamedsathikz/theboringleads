import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import scaleSubmissions from "./api/scale-submissions.js";

function localScaleSubmissionApi() {
  return {
    name: "local-scale-submission-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api/scale-submissions", (req, res) => {
        let body = "";
        req.setEncoding("utf8");
        req.on("data", (chunk) => {
          body += chunk;
        });
        req.on("end", async () => {
          req.body = body;
          res.status = (status) => {
            res.statusCode = status;
            return res;
          };
          res.json = (value) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(value));
            return res;
          };

          try {
            await scaleSubmissions(req, res);
          } catch (error) {
            server.config.logger.error("Local Scale submission failed:", error);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "We couldn't send your form right now." }));
            }
          }
        });
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["GMAIL_USER", "GMAIL_APP_PASSWORD"]) {
    if (env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [react(), localScaleSubmissionApi()]
  };
});
