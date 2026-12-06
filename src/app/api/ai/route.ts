import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();
    if (!prompt) {
      return NextResponse.json({ ok: false, error: 'Prompt is required' }, { status: 400 });
    }

    const key = process.env.GEMINI_API_KEY;
    if (key) {
      const models = Array.isArray(body?.models) && body.models.length
        ? body.models
        : ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

      for (const model of models) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: {
                  temperature: typeof body?.temperature === 'number' ? body.temperature : 0.4,
                  maxOutputTokens: 2048,
                },
                ...(body?.systemPrompt
                  ? { systemInstruction: { parts: [{ text: body.systemPrompt }] } }
                  : {}),
              }),
            }
          );
          if (res.ok) {
            const data: any = await res.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (typeof text === 'string' && text.trim()) {
              return NextResponse.json({ ok: true, text: text.trim(), model });
            }
          }
        } catch {
          // continue to next model
        }
      }
    }

    // Fallback to secure Cloudflare Worker Proxy
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const proxyRes = await fetch('https://bot.danshyar.ir/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!proxyRes.ok) {
        return NextResponse.json(
          { ok: false, error: `Proxy error (${proxyRes.status})` },
          { status: proxyRes.status }
        );
      }
      const proxyData = await proxyRes.json();
      return NextResponse.json(proxyData, { status: proxyRes.status });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Internal AI route error' },
      { status: 500 }
    );
  }
}
