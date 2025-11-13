/**
 * Cloudflare Worker for sentiment analysis using Workers AI
 * 
 * This worker accepts POST requests with text input and returns
 * sentiment analysis results using the DistilBERT model.
 */

interface Env {
  AI: any;
}

interface SentimentRequest {
  text: string;
}

interface SentimentResult {
  label: string;
  score: number;
}

interface AIResponse {
  result: SentimentResult[];
}

interface ErrorResponse {
  error: string;
  details?: string;
}

interface SuccessResponse {
  sentiment: string;
  confidence: number;
  text: string;
}

/**
 * CORS headers for cross-origin requests
 */
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * Handle OPTIONS requests for CORS preflight
 */
function handleOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

/**
 * Create a JSON response with CORS headers
 */
function jsonResponse(data: any, status: number = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...CORS_HEADERS,
    },
  });
}

/**
 * Validate the request body
 */
function validateRequest(body: any): { valid: boolean; error?: string } {
  if (!body) {
    return { valid: false, error: 'Request body is required' };
  }

  if (typeof body.text !== 'string') {
    return { valid: false, error: 'Field "text" must be a string' };
  }

  if (body.text.trim().length === 0) {
    return { valid: false, error: 'Field "text" cannot be empty' };
  }

  if (body.text.length > 5000) {
    return { valid: false, error: 'Field "text" exceeds maximum length of 5000 characters' };
  }

  return { valid: true };
}

/**
 * Perform sentiment analysis using Workers AI
 */
async function analyzeSentiment(ai: any, text: string): Promise<SuccessResponse> {
  const response = await ai.run(
    '@cf/huggingface/distilbert-sst-2-int8',
    { text }
  ) as AIResponse;

  if (!response || !response.result || response.result.length === 0) {
    throw new Error('No results returned from AI model');
  }

  // Get the top result (highest confidence)
  const topResult = response.result[0];

  return {
    sentiment: topResult.label,
    confidence: Math.round(topResult.score * 10000) / 10000, // Round to 4 decimal places
    text: text,
  };
}

/**
 * Main request handler
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return handleOptions();
    }

    // Only accept POST requests
    if (request.method !== 'POST') {
      return jsonResponse(
        { error: 'Method not allowed', details: 'Only POST requests are accepted' } as ErrorResponse,
        405
      );
    }

    try {
      // Parse request body
      let body: SentimentRequest;
      try {
        body = await request.json() as SentimentRequest;
      } catch (e) {
        return jsonResponse(
          { error: 'Invalid JSON', details: 'Request body must be valid JSON' } as ErrorResponse,
          400
        );
      }

      // Validate request
      const validation = validateRequest(body);
      if (!validation.valid) {
        return jsonResponse(
          { error: 'Validation error', details: validation.error } as ErrorResponse,
          400
        );
      }

      // Perform sentiment analysis
      const result = await analyzeSentiment(env.AI, body.text);

      return jsonResponse(result, 200);

    } catch (error) {
      console.error('Error processing request:', error);
      
      return jsonResponse(
        {
          error: 'Internal server error',
          details: error instanceof Error ? error.message : 'An unexpected error occurred'
        } as ErrorResponse,
        500
      );
    }
  },
};
