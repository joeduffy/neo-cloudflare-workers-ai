import * as pulumi from "@pulumi/pulumi";
import * as cloudflare from "@pulumi/cloudflare";
import * as fs from "fs";
import * as crypto from "crypto";

// Get Cloudflare account ID from config
// The ESC environment provides accountId at the project level
const config = new pulumi.Config();
const accountId = config.require("accountId");

// Read the worker script
const workerScript = fs.readFileSync("worker.ts", "utf8");

// Calculate SHA256 hash of the worker script
const scriptHash = crypto.createHash("sha256").update(workerScript).digest("hex");

// Create the Workers AI script
const sentimentWorker = new cloudflare.WorkersScript("sentiment-analysis-worker", {
    accountId: accountId,
    scriptName: "sentiment-analysis",
    content: workerScript,
    mainModule: "worker.ts",
    compatibilityDate: "2024-11-01",
    compatibilityFlags: ["nodejs_compat"],
    
    // Configure AI binding for Workers AI
    bindings: [{
        name: "AI",
        type: "ai",
    }],
});

// Export the worker script name
export const workerScriptName = sentimentWorker.scriptName;
export const workerUrl = pulumi.interpolate`https://sentiment-analysis.${accountId}.workers.dev`;
