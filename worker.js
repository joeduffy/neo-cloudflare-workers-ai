/**
 * Cloudflare Worker for sentiment analysis using Workers AI
 * Model: @cf/huggingface/distilbert-sst-2-int8
 */

/**
 * CORS headers for cross-origin requests
 */
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

/**
 * Handle OPTIONS requests for CORS preflight
 */
function handleOptions() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

/**
 * Create error response with proper CORS headers
 */
function errorResponse(message, status = 400, details) {
  const body = { error: message };
  if (details) {
    body.details = details;
  }
  
  return new Response(JSON.stringify(body), {
    status,
    headers: CORS_HEADERS,
  });
}

/**
 * Create success response with proper CORS headers
 */
function successResponse(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: CORS_HEADERS,
  });
}

/**
 * Validate request body
 */
function validateRequest(body) {
  return body && typeof body.text === 'string' && body.text.trim().length > 0;
}

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return handleOptions();
    }

    // Only accept POST requests
    if (request.method !== 'POST') {
      return errorResponse('Method not allowed. Use POST.', 405);
    }

    // Validate content type
    const contentType = request.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return errorResponse('Content-Type must be application/json', 415);
    }

    try {
      // Parse request body
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return errorResponse('Invalid JSON in request body', 400);
      }

      // Validate request structure
      if (!validateRequest(body)) {
        return errorResponse(
          'Invalid request body. Expected: { "text": "your text here" }',
          400
        );
      }

      const text = body.text.trim();

      // Check text length (reasonable limit)
      if (text.length > 5000) {
        return errorResponse('Text too long. Maximum 5000 characters.', 400);
      }

      // Call Workers AI for sentiment analysis
      const aiResponse = await env.AI.run(
        '@cf/huggingface/distilbert-sst-2-int8',
        {
          text: text,
        }
      );

      // Validate AI response
      if (!aiResponse || !aiResponse.result || !Array.isArray(aiResponse.result) || aiResponse.result.length === 0) {
        return errorResponse('Failed to analyze sentiment', 500, 'Invalid AI response');
      }

      // Get the top result (highest confidence)
      const topResult = aiResponse.result.reduce((prev, current) => 
        (current.score > prev.score) ? current : prev
      );

      // Return formatted response
      return successResponse({
        sentiment: topResult.label,
        confidence: Math.round(topResult.score * 10000) / 100, // Convert to percentage with 2 decimals
        text: text,
      });

    } catch (error) {
      // Handle unexpected errors
      console.error('Error processing request:', error);
      return errorResponse(
        'Internal server error',
        500,
        error.message || 'Unknown error'
      );
    }
  },
};
