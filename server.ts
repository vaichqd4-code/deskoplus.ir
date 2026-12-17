import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { GoogleGenAI, Type } from '@google/genai';
import { renderSeoDocument, seoForRequest } from './src/seo/document';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'deskoplus-server',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/ai/polish-resume', async (req: Request, res: Response) => {
    const { section, content, roleTitle, lang } = req.body ?? {};
    const targetLang = lang === 'en' ? 'en' : 'fa';

    if (typeof content !== 'string' || content.trim().length < 8) {
      res.status(400).json({
        error:
          targetLang === 'en'
            ? 'Please enter at least 8 characters to polish.'
            : 'لطفاً حداقل ۸ کاراکتر متن وارد کنید تا بازنویسی حرفه‌ای انجام شود.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          targetLang === 'en'
            ? 'AI service key is not configured on the server yet.'
            : 'کلید سرویس هوش مصنوعی روی سرور تنظیم نشده است. لطفاً پس از تنظیم کلید مجدداً تلاش کنید.',
      });
      return;
    }

    try {
      const systemInstruction =
        targetLang === 'en'
          ? 'You are an executive ATS resume strategist. Rewrite the candidate section cleanly with strong action verbs, measurable impact phrasing (without inventing fake metrics), zero fluff, and high readability. Keep output concise (max 110 words for polishedText) and provide 2–3 concrete improvements.'
          : 'شما مشاور ارشد نگارش رزومه استاندارد ATS و منابع انسانی هستید. متن بخش رزومه کاربر را به فارسی بسیار روان، حرفه‌ای، کوبنده و دستاورد‌محور بازنویسی کنید (بدون ساختن اعداد جعلی). متن بازنویسی‌شده حداکثر ۱۱۵ کلمه باشد و ۲ تا ۳ نکته بهبود مشخص ارائه دهید.';

      const userPrompt = `Section: ${typeof section === 'string' ? section : 'summary'}\nTarget Role: ${
        typeof roleTitle === 'string' ? roleTitle : 'Specialist'
      }\nOriginal Content:\n${content.trim().slice(0, 2500)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              polishedText: {
                type: Type.STRING,
                description: 'The polished, ATS-friendly rewritten text.',
              },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 brief bullet points explaining what was improved.',
              },
            },
            required: ['polishedText', 'improvements'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        polishedText?: string;
        improvements?: string[];
      };

      if (!parsed.polishedText || typeof parsed.polishedText !== 'string') {
        throw new Error('Invalid AI JSON payload');
      }

      res.json({
        polishedText: parsed.polishedText.trim(),
        improvements: Array.isArray(parsed.improvements)
          ? parsed.improvements.slice(0, 4).map(String)
          : [],
      });
    } catch (err) {
      console.error('[AI polish-resume error]', err);
      res.status(502).json({
        error:
          targetLang === 'en'
            ? 'Failed to generate AI resume refinement. Please try again.'
            : 'در ارتباط با سرویس هوش مصنوعی خطایی رخ داد. لطفاً لحظاتی دیگر دوباره تلاش کنید.',
      });
    }
  });

  app.post('/api/ai/legal-assistant', async (req: Request, res: Response) => {
    const { action, contractTitle, clauses, userPrompt, lang } = req.body ?? {};
    const targetLang = lang === 'en' ? 'en' : 'fa';
    const validAction =
      action === 'summarize' || action === 'review_risks' || action === 'draft_clause'
        ? action
        : 'review_risks';

    const clauseList = Array.isArray(clauses)
      ? clauses.filter((c): c is string => typeof c === 'string' && c.trim().length > 0).slice(0, 20)
      : [];

    if (clauseList.length === 0 && (typeof userPrompt !== 'string' || !userPrompt.trim())) {
      res.status(400).json({
        error:
          targetLang === 'en'
            ? 'Contract text or a question is required.'
            : 'متن قرارداد یا درخواست خود را وارد نمایید.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          targetLang === 'en'
            ? 'AI legal assistant key is not configured on the server yet.'
            : 'کلید سرویس دستیار هوشمند روی سرور تنظیم نشده است.',
      });
      return;
    }

    try {
      const systemInstruction =
        targetLang === 'en'
          ? 'You are a careful contract drafting & plain-language review assistant for DeskoPlus. Summarize risks, clarity gaps, or draft requested contract clauses neutrally in clean business English. Always clarify that your output is informational drafting assistance, not formal legal counsel.'
          : 'شما دستیار هوشمند تنظیم و بررسی پیش‌نویس قرارداد در پلتفرم دسکو پلاس هستید. با فارسی دقیق، حقوقی-اداری و کاملاً بی‌طرف، ریسک‌ها را خلاصه کنید یا بندهای پیشنهادی شفاف و قابل درج در قرارداد تنظیم کنید. لحن علمی و کوتاه باشد (حداکثر ۲۲۰ کلمه برای پاسخ اصلی) و همیشه تاکید کنید این بررسی جایگزین مشاوره وکیل دادگستری نیست.';

      const taskInstruction =
        validAction === 'summarize'
          ? 'Summarize key obligations, payment triggers, and deadlines in plain bullet points.'
          : validAction === 'draft_clause'
            ? `Draft 1 to 2 clear, balanced contract clauses based on this request: ${
                typeof userPrompt === 'string' ? userPrompt.trim().slice(0, 600) : ''
              }`
            : 'Identify any missing safeguards, ambiguous numbers/deadlines, or one-sided risks in these clauses.';

      const contentBlock = [
        `Document Title: ${typeof contractTitle === 'string' ? contractTitle : 'Contract Draft'}`,
        `Task: ${taskInstruction}`,
        clauseList.length > 0 ? `Clauses:\n${clauseList.map((c, i) => `${i + 1}. ${c}`).join('\n')}` : '',
        typeof userPrompt === 'string' && userPrompt.trim()
          ? `User Note: ${userPrompt.trim().slice(0, 600)}`
          : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contentBlock,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: {
                type: Type.STRING,
                description: 'Concise analysis, summary, or explanation.',
              },
              suggestedClauses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Ready-to-insert contract clauses if applicable (0 to 3 clauses).',
              },
            },
            required: ['answer', 'suggestedClauses'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        answer?: string;
        suggestedClauses?: string[];
      };

      if (!parsed.answer || typeof parsed.answer !== 'string') {
        throw new Error('Invalid AI legal assistant payload');
      }

      res.json({
        answer: parsed.answer.trim(),
        suggestedClauses: Array.isArray(parsed.suggestedClauses)
          ? parsed.suggestedClauses.filter(Boolean).slice(0, 3).map(String)
          : [],
        disclaimer:
          targetLang === 'en'
            ? 'Informational drafting aid only — consult a licensed attorney for high-stakes disputes.'
            : 'این تحلیل صرفاً راهنمای تنظیم پیش‌نویس است و جایگزین مشاوره رسمی وکیل دادگستری نمی‌باشد.',
      });
    } catch (err) {
      console.error('[AI legal-assistant error]', err);
      res.status(502).json({
        error:
          targetLang === 'en'
            ? 'Unable to reach AI assistant right now. Please retry.'
            : 'در ارتباط با دستیار هوشمند خطایی رخ داد. لطفاً دوباره تلاش کنید.',
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    // Let the application shell produce route-specific head tags even for /?article=... .
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        const head = seoForRequest(req.originalUrl);
        if (head.noindex) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        res.type('html').send(renderSeoDocument(fs.readFileSync(indexFile, 'utf8'), head));
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DeskoPlus server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DeskoPlus server:', err);
  process.exit(1);
});
