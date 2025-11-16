export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Get Cloudflare Access JWT
    const jwt = request.headers.get("Cf-Access-Jwt-Assertion");
    if (!jwt) return new Response("Unauthorized", { status: 401 });

    // Decode JWT payload
    const payload = JSON.parse(
      atob(jwt.split(".")[1])
    );

    const email = payload.email;
    const country = request.headers.get("cf-ipcountry") || "Unknown";
    const timestamp = new Date().toISOString();

    // Route: /secure
    if (path === "/secure") {
      return new Response(
        `
        <html>
          <body>
            <p>${email} authenticated at ${timestamp} from 
              <a href="/secure/${country}">${country}</a>
            </p>
          </body>
        </html>
        `,
        { headers: { "Content-Type": "text/html" } }
      );
    }

    // Route: /secure/{COUNTRY}
    if (path.startsWith("/secure/")) {
      const code = path.split("/")[2]; // Country code
      const object = await env.FLAGS.get(`${code.toUpperCase()}.png`);
      if (!object) return new Response("Flag not found", { status: 404 });

      return new Response(object.body, {
        headers: { "Content-Type": "image/png" },
      });
    }

    return new Response("Not found", { status: 404 });
  }
};
