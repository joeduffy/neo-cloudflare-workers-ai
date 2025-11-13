import * as pulumi from "@pulumi/pulumi";
import * as cloudflare from "@pulumi/cloudflare";
import * as fs from "fs";
import * as crypto from "crypto";

// Get configuration
const config = new pulumi.Config();
const accountId = config.require("accountId");

// Read the worker script (JavaScript for ES module compatibility)
const workerScript = fs.readFileSync("worker.js", "utf8");

// Calculate SHA-256 hash for content tracking
const contentHash = crypto.createHash("sha256").update(workerScript).digest("hex");

// Create the Workers AI script using module format
const sentimentWorker = new cloudflare.WorkersScript("sentiment-analysis-worker", {
    accountId: accountId,
    scriptName: "sentiment-analysis",
    content: workerScript,
    mainModule: "worker.js",  // Specify main module for ES module format
    compatibilityDate: "2024-11-01",
    compatibilityFlags: ["nodejs_compat"],
    
    // AI binding configuration
    bindings: [{
        name: "AI",
        type: "ai",
    }],
    
    // Smart placement for Workers AI
    placement: {
        mode: "smart",
    },
    
    // Logpush configuration (optional, for production monitoring)
    logpush: false,
});

// Export the worker URL
export const workerUrl = pulumi.interpolate`https://sentiment-analysis.${accountId}.workers.dev`;
export const workerName = sentimentWorker.scriptName;
export const workerId = sentimentWorker.etag;
