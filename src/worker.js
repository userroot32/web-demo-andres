/**
 * Cloudflare Worker - Web Personal de Seguridad Informática
 *
 * Este worker sirve los archivos estáticos de /public y añade
 * cabeceras de seguridad HTTP en todas las respuestas.
 *
 * Buenas prácticas aplicadas:
 *  - Content-Security-Policy (CSP)
 *  - HSTS (HTTP Strict Transport Security)
 *  - X-Content-Type-Options
 *  - X-Frame-Options
 *  - Referrer-Policy
 *  - Permissions-Policy
 *  - Cache-Control por tipo de recurso
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Redirigir HTTP → HTTPS en producción
    if (
      env.ENVIRONMENT === "production" &&
      url.protocol === "http:" &&
      !url.hostname.includes("localhost")
    ) {
      return Response.redirect(
        `https://${url.hostname}${url.pathname}${url.search}`,
        301
      );
    }

    // Bloquear métodos HTTP no necesarios
    const allowedMethods = ["GET", "HEAD", "OPTIONS"];
    if (!allowedMethods.includes(request.method)) {
      return new Response("Método no permitido", { status: 405 });
    }

    // Responder a preflight CORS si fuera necesario
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    // Servir el asset estático
    let response;
    try {
      response = await env.ASSETS.fetch(request);
    } catch {
      return errorPage(500, "Error interno del servidor");
    }

    // Si el asset no existe, devolver 404 personalizado
    if (response.status === 404) {
      const notFoundAsset = await env.ASSETS.fetch(
        new Request(`${url.origin}/404.html`)
      ).catch(() => null);

      const body = notFoundAsset
        ? await notFoundAsset.text()
        : "<h1>404 - Página no encontrada</h1>";

      return new Response(body, {
        status: 404,
        headers: {
          "Content-Type": "text/html;charset=UTF-8",
          ...securityHeaders(url.pathname),
        },
      });
    }

    // Clonar la respuesta añadiendo nuestras cabeceras
    const newHeaders = new Headers(response.headers);
    const security = securityHeaders(url.pathname);
    for (const [key, value] of Object.entries(security)) {
      newHeaders.set(key, value);
    }

    return new Response(response.body, {
      status: response.status,
      headers: newHeaders,
    });
  },
};

// ─── Cabeceras de seguridad ────────────────────────────────────────────────────

function securityHeaders(pathname) {
  const isHTML = !pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?)$/);

  return {
    // Fuerza HTTPS durante 1 año e incluye subdominios
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",

    // Evita que el navegador "adivine" el tipo MIME
    "X-Content-Type-Options": "nosniff",

    // Impide que la web se cargue dentro de un iframe (clickjacking)
    "X-Frame-Options": "DENY",

    // Controla qué información se envía en la cabecera Referer
    "Referrer-Policy": "strict-origin-when-cross-origin",

    // Desactiva funciones del navegador que no necesitamos
    "Permissions-Policy":
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()",

    // Content Security Policy: sólo permite recursos del mismo origen
    // Ajusta si necesitas cargar fuentes o scripts externos
    ...(isHTML && {
      "Content-Security-Policy": [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",       // unsafe-inline permite estilos en etiqueta <style>
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests",
      ].join("; "),
    }),

    // Cache: archivos estáticos (css, js, imágenes) se cachean 1 año
    // HTML se valida en cada petición para reflejar cambios
    "Cache-Control": isHTML
      ? "no-cache, no-store, must-revalidate"
      : "public, max-age=31536000, immutable",
  };
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
}

function errorPage(status, message) {
  return new Response(
    `<!DOCTYPE html><html lang="es"><body><h1>${status} - ${message}</h1></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html;charset=UTF-8",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}
