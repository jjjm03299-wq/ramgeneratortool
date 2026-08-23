export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Serve an HTML page at the root to generate secret keys in-browser using Web Crypto
    if (url.pathname === "/" || url.pathname === "") {
      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>API Key Generator</title>
  <style>
    body { font-family: monospace; max-width: 600px; margin: 40px auto; padding: 20px; background: #1e1e1e; color: #d4d4d4; }
    button { padding: 10px 15px; font-size: 14px; cursor: pointer; background: #0e639c; color: white; border: none; border-radius: 4px; }
    button:hover { background: #1177bb; }
    pre { background: #252526; padding: 15px; border-radius: 6px; word-break: break-all; color: #4ec9b0; }
  </style>
</head>
<body>
  <h2>Cloudflare Worker API Key Generator</h2>
  <p>Click below to generate a new Web Crypto secret key:</p>
  <button onclick="generateKey()">Generate Secret Key</button>
  <h3>Your Secret Key:</h3>
  <pre id="keyDisplay">Click the button...</pre>

  <script>
    async function generateKey() {
      const array = new Uint8Array(16);
      window.crypto.getRandomValues(array);
      const hex = Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
      const secretKey = \`sk_test_\${hex}\`;
      document.getElementById('keyDisplay').textContent = secretKey;
    }
  </script>
</body>
</html>`;
      return new Response(htmlContent, {
        status: 200,
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    // Only allow POST requests for the API routes
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: "Method Not Allowed. Use POST." }), {
        status: 405,
        headers: { "Content-Type": "application/json" }
      });
    }

    const authHeader = request.headers.get("Authorization");

    // Check for missing auth header -> Return 401 response
    if (!authHeader) {
      return new Response(JSON.stringify({
        message: "You did not provide an API key. You need to provide your API key in the Authorization header, using Bearer auth (e.g. 'Authorization: Bearer YOUR_SECRET_KEY')."
      }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    // Check for invalid auth header -> Return 400 response
    if (!authHeader.startsWith("Bearer sk_test_")) {
      return new Response(JSON.stringify({
        message: "Invalid API key."
      }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    // Success -> Return get-ram JSON payload
    if (url.pathname.includes("get-ram.json")) {
      return new Response(JSON.stringify({
        ram_mb: 1024,
        available: true,
        unit: "MB"
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Not Found" }), { 
      status: 404, 
      headers: { "Content-Type": "application/json" } 
    });
  }
};
