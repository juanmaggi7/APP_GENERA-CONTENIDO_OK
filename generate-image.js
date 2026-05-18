// api/generate-image.js
// Vercel Serverless Function — proxy para OpenAI Images API
// Resuelve el problema de CORS al llamar OpenAI desde el frontend

export default async function handler(req, res) {
  // Solo POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // CORS headers para que el frontend pueda llamar este endpoint
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { prompt, model = "dall-e-3" } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt requerido" });
  }

  try {
    const openaiRes = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        prompt,
        n: 1,
        size: "1024x1024",
        // gpt-image-1 usa output_format, dall-e-3 usa response_format
        ...(model === "gpt-image-1"
          ? { output_format: "b64_json" }
          : { response_format: "b64_json" }),
      }),
    });

    const data = await openaiRes.json();

    if (!openaiRes.ok) {
      return res.status(openaiRes.status).json({
        error: data.error?.message || "Error de OpenAI",
      });
    }

    return res.status(200).json({
      image: "data:image/png;base64," + data.data[0].b64_json,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
