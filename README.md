# Cloudflare Workers AI - Sentiment Analysis

A production-ready Cloudflare Worker that performs sentiment analysis on text using Workers AI and the DistilBERT model.

## Features

- **AI-Powered Sentiment Analysis**: Uses `@cf/huggingface/distilbert-sst-2-int8` model
- **RESTful API**: Simple POST endpoint accepting JSON
- **CORS Support**: Configured for cross-origin requests
- **Error Handling**: Comprehensive validation and error responses
- **Production Ready**: Deployed via Pulumi Infrastructure as Code

## Architecture

```
Client → POST /sentiment → Cloudflare Worker → Workers AI (DistilBERT) → JSON Response
```

## API Reference

### Endpoint

```
POST https://sentiment-analysis.<account-id>.workers.dev
```

### Request

**Headers:**
- `Content-Type: application/json`

**Body:**
```json
{
  "text": "Your text to analyze"
}
```

**Constraints:**
- `text` field is required
- Maximum text length: 5000 characters
- Text must be a non-empty string

### Response

**Success (200 OK):**
```json
{
  "sentiment": "POSITIVE",
  "confidence": 99.87,
  "text": "I love this product!"
}
```

**Error (4xx/5xx):**
```json
{
  "error": "Error message",
  "details": "Additional details (optional)"
}
```

### Response Fields

- `sentiment`: Either "POSITIVE" or "NEGATIVE"
- `confidence`: Confidence score as a percentage (0-100)
- `text`: The original text that was analyzed

## Usage Examples

### Basic Example

```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"text": "I love this product!"}'
```

**Response:**
```json
{
  "sentiment": "POSITIVE",
  "confidence": 99.87,
  "text": "I love this product!"
}
```

### Negative Sentiment

```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"text": "This is terrible and disappointing."}'
```

**Response:**
```json
{
  "sentiment": "NEGATIVE",
  "confidence": 99.91,
  "text": "This is terrible and disappointing."
}
```

### Longer Text

```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d '{
    "text": "The customer service was excellent. The team was responsive, helpful, and went above and beyond to solve my issue. Highly recommended!"
  }'
```

### Error Handling Examples

**Missing text field:**
```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response:**
```json
{
  "error": "Invalid request body. Expected: { \"text\": \"your text here\" }"
}
```

**Invalid JSON:**
```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d 'not valid json'
```

**Response:**
```json
{
  "error": "Invalid JSON in request body"
}
```

**Wrong HTTP method:**
```bash
curl -X GET https://sentiment-analysis.<account-id>.workers.dev
```

**Response:**
```json
{
  "error": "Method not allowed. Use POST."
}
```

## Deployment

### Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Cloudflare API Token**: Create one with Workers permissions
3. **Pulumi Account**: Sign up at [pulumi.com](https://pulumi.com)
4. **Node.js**: Version 18 or later

### Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd neo-cloudflare-workers-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Cloudflare credentials:**
   
   Set your Cloudflare account ID in `Pulumi.dev.yaml`:
   ```yaml
   config:
     cloudflare:accountId: "your-account-id-here"
   ```
   
   Set your Cloudflare API token as an environment variable or Pulumi secret:
   ```bash
   # Option 1: Environment variable
   export CLOUDFLARE_API_TOKEN="your-api-token"
   
   # Option 2: Pulumi secret
   pulumi config set cloudflare:apiToken --secret
   ```

4. **Deploy:**
   ```bash
   pulumi up
   ```

### CI/CD Deployment

This project includes a GitHub Actions workflow for automated deployment:

1. **Set GitHub Secrets:**
   - `PULUMI_ACCESS_TOKEN`: Your Pulumi access token
   - `CLOUDFLARE_API_TOKEN`: Your Cloudflare API token
   - `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare account ID

2. **Push to main branch:**
   ```bash
   git push origin main
   ```

The workflow will automatically deploy your Worker on every push to the main branch.

## Development

### Project Structure

```
.
├── index.ts              # Pulumi infrastructure code
├── worker.ts             # Cloudflare Worker script
├── Pulumi.yaml           # Pulumi project configuration
├── Pulumi.dev.yaml       # Dev stack configuration
├── package.json          # Node.js dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md             # This file
```

### Local Testing

To test the Worker locally, you can use the Cloudflare Workers CLI (Wrangler):

```bash
npm install -g wrangler
wrangler dev worker.ts
```

### Modifying the Worker

1. Edit `worker.ts` to change the Worker logic
2. Run `npx tsc --noEmit` to check for TypeScript errors
3. Deploy with `pulumi up`

## Configuration

### Worker Settings

The Worker is configured with:
- **Compatibility Date**: `2024-11-01`
- **Compatibility Flags**: `nodejs_compat`
- **Smart Placement**: Enabled for optimal performance
- **AI Binding**: Named `AI` for Workers AI access

### Customization

You can customize the Worker by modifying `index.ts`:

```typescript
const sentimentWorker = new cloudflare.WorkersScript("sentiment-analysis-worker", {
    accountId: accountId,
    scriptName: "sentiment-analysis",
    content: workerScript,
    compatibilityDate: "2024-11-01",
    compatibilityFlags: ["nodejs_compat"],
    
    bindings: [{
        name: "AI",
        type: "ai",
    }],
    
    placement: {
        mode: "smart",
    },
    
    logpush: false, // Enable for production logging
});
```

## Monitoring

### Cloudflare Dashboard

Monitor your Worker in the Cloudflare dashboard:
1. Go to Workers & Pages
2. Select your Worker
3. View metrics, logs, and analytics

### Enable Logpush

To enable detailed logging, set `logpush: true` in `index.ts`:

```typescript
logpush: true,
```

## Troubleshooting

### Common Issues

**Issue: "AI binding not found"**
- Ensure your Cloudflare account has Workers AI enabled
- Verify the binding configuration in `index.ts`

**Issue: "Account ID not set"**
- Check `Pulumi.dev.yaml` has the correct account ID
- Verify with: `pulumi config get cloudflare:accountId`

**Issue: "API token invalid"**
- Ensure your Cloudflare API token has Workers permissions
- Regenerate the token if needed

**Issue: "Worker not responding"**
- Check the Cloudflare dashboard for deployment status
- Review Worker logs for errors

## Cost

Cloudflare Workers AI pricing:
- **Free Tier**: 10,000 requests per day
- **Paid Plans**: $0.011 per 1,000 requests

See [Cloudflare Workers AI Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) for details.

## Security

- **CORS**: Configured to allow all origins (`*`). Restrict in production if needed.
- **Rate Limiting**: Consider adding rate limiting for production use
- **Input Validation**: Text length limited to 5000 characters
- **Error Handling**: Errors don't expose sensitive information

## License

MIT

## Support

For issues and questions:
- Cloudflare Workers: [Cloudflare Community](https://community.cloudflare.com/)
- Pulumi: [Pulumi Community Slack](https://slack.pulumi.com/)
- Workers AI: [Cloudflare AI Docs](https://developers.cloudflare.com/workers-ai/)
