/**
 * Script opcional para crear automáticamente un monitor en UptimeRobot
 * apuntando al endpoint /api/health de Pub Rubio Pedidos.
 *
 * Uso:
 *   1. Obtén tu Main API Key en UptimeRobot (Integrations & API -> Main API Key).
 *   2. Añade UPTIMEROBOT_API_KEY y NEXT_PUBLIC_SITE_URL en tu archivo .env.local.
 *   3. Ejecuta: npm run setup:uptimerobot
 */
import "dotenv/config";

const API_KEY = process.env.UPTIMEROBOT_API_KEY;
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://pedidosrubiopub.vercel.app"
).replace(/\/+$/, "");

if (!API_KEY) {
  console.error(
    "❌ Falta UPTIMEROBOT_API_KEY en .env.local (obténla en UptimeRobot -> Integrations & API)."
  );
  process.exit(1);
}

const monitorUrl = `${SITE_URL}/api/health`;

async function main() {
  console.log(`📡 Creando monitor en UptimeRobot para ${monitorUrl}...`);

  const body = new URLSearchParams({
    api_key: API_KEY,
    format: "json",
    type: "1", // HTTP(s)
    friendly_name: "Pub Rubio Pedidos (Health)",
    url: monitorUrl,
    interval: "300", // 5 minutos (plan gratuito)
  });

  const res = await fetch("https://api.uptimerobot.com/v2/newMonitor", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Cache-Control": "no-cache",
    },
    body: body.toString(),
  });

  const data = await res.json();
  if (data.stat === "ok") {
    console.log(`✅ Monitor creado correctamente (ID: ${data.monitor?.id}).`);
  } else if (data.error?.type === "already_exists") {
    console.log("• El monitor ya existía en tu cuenta de UptimeRobot.");
  } else {
    console.error("❌ Error de UptimeRobot:", data.error || data);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ Error conectando con UptimeRobot:", err);
  process.exit(1);
});
