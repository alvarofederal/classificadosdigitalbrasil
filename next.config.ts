import type { NextConfig } from "next"
import { DOMINIO_DO_SITE, DOMINIOS_ANTIGOS } from "./src/infrastructure/endereco-do-site"

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  // Fotos entregues pelo Cloudinary; data: para o QR Code do Pix; blob: para a prévia antes do upload.
  "img-src 'self' data: blob: https://res.cloudinary.com",
  // Upload direto e assinado ao Cloudinary (ADR-05).
  "connect-src 'self' https://api.cloudinary.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ")

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // RNF-07, ADR-30: o endereço antigo leva ao atual, com o mesmo caminho. /api fica de fora: o aviso
  // de um pagamento criado com o endereço antigo é um POST, e o gateway não segue redirecionamento.
  async redirects() {
    return DOMINIOS_ANTIGOS.map((antigo) => ({
      source: "/:caminho((?!api/).*)",
      has: [{ type: "host" as const, value: antigo }],
      destination: `https://${DOMINIO_DO_SITE}/:caminho`,
      permanent: true,
    }))
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: CSP },
        ],
      },
    ]
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }],
  },
}

export default nextConfig
