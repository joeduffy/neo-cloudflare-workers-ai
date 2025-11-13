# Cloudflare Workers AI - Sentiment Analysis

A production-ready Cloudflare Worker that performs sentiment analysis on text input using Workers AI and the DistilBERT model.

## Features

- **AI-Powered Sentiment Analysis**: Uses the `@cf/huggingface/distilbert-sst-2-int8` model
- **RESTful API**: Simple POST endpoint accepting JSON payloads
- **CORS Support**: Configured for cross-origin requests
- **Error Handling**: Comprehensive validation and error responses
- **Production Ready**: Deployed via Pulumi Infrastructure as Code

## Architecture

This project uses:
- **Cloudflare Workers**: Serverless execution environment
- **Workers AI**: Cloudflare's AI inference platform
- **Pulumi**: Infrastructure as Code for deployment
- **TypeScript**: Type-safe development

## API Reference

### Endpoint

```
POST https://sentiment-analysis.<account-id>.workers.dev
```

### Request Format

```json
{
  "text": "Your text to analyze"
}
```

### Response Format

**Success (200 OK):**
```json
{
  "sentiment": "POSITIVE",
  "confidence": 0.9998,
  "text": "Your text to analyze"
}
```

**Error (400/500):**
```json
{
  "error": "Error type",
  "details": "Detailed error message"
}
```

### Sentiment Values

- `POSITIVE`: Text expresses positive sentiment
- `NEGATIVE`: Text expresses negative sentiment

## Usage Examples

### Basic Sentiment Analysis

```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"text": "I love this product! It works great."}'
```

**Response:**
```json
{
  "sentiment": "POSITIVE",
  "confidence": 0.9998,
  "text": "I love this product! It works great."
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
  "confidence": 0.9995,
  "text": "This is terrible and disappointing."
}
```

### Error Handling - Missing Text

```bash
curl -X POST https://sentiment-analysis.<account-id>.workers.dev \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response:**
```json
{
  "error": "Validation error",
  "details": "Field \"text\" must be a string"
}
```

### Error Handling - Invalid Method

```bash
curl -X GET https://sentiment-analysis.<account-id>.workers.dev
```

**Response:**
```json
{
  "error": "Method not allowed",
  "details": "Only POST requests are accepted"
}
```

## Deployment

### Prerequisites

1. [Pulumi CLI](https://www.pulumi.com/docs/get-started/install/) installed
2. [Node.js](https://nodejs.org/) (v16.17.0 or later)
3. Cloudflare account with Workers AI enabled
4. Cloudflare API token with Workers permissions

### Configuration

Set your Cloudflare account ID:

```bash
pulumi config set cloudflare:accountId <your-account-id>
pulumi config set cloudflare:apiToken <your-api-token> --secret
```

### Deploy

```bash
# Install dependencies
npm install

# Select the dev stack
pulumi stack select dev

# Deploy the worker
pulumi up
```

### Outputs

After deployment, Pulumi will output:
- `workerScriptName`: The name of the deployed worker script
- `workerUrl`: The URL where your worker is accessible

## Development

### Project Structure

```
.
├── index.ts          # Pulumi infrastructure code
├── worker.ts         # Worker script with AI logic
├── package.json      # Node.js dependencies
├── tsconfig.json     # TypeScript configuration
└── README.md         # This file
```

### Local Testing

The worker can be tested locally using Wrangler:

```bash
npx wrangler dev
```

Note: Local development will still access your Cloudflare account for AI inference and will incur usage charges.

### Type Checking

```bash
npx tsc --noEmit
```

## Validation & Limits

- **Text Length**: Maximum 5,000 characters
- **Content-Type**: Must be `application/json`
- **Method**: Only POST requests accepted
- **Required Fields**: `text` field is required

## Error Codes

| Status Code | Error Type | Description |
|-------------|------------|-------------|
| 200 | Success | Sentiment analysis completed |
| 400 | Validation error | Invalid request format or missing fields |
| 400 | Invalid JSON | Request body is not valid JSON |
| 405 | Method not allowed | Non-POST request received |
| 500 | Internal server error | AI model error or unexpected failure |

## Model Information

This worker uses the **DistilBERT SST-2** model:
- **Model ID**: `@cf/huggingface/distilbert-sst-2-int8`
- **Type**: Binary sentiment classification
- **Training**: Stanford Sentiment Treebank (SST-2)
- **Optimization**: INT8 quantized for fast inference

## License

MIT

## Support

For issues or questions:
- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Workers AI: https://developers.cloudflare.com/workers-ai/
- Pulumi: https://www.pulumi.com/docs/
