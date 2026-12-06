import { NextRequest, NextResponse } from 'next/server';
import { extractProfileWithAI } from '@/lib/cv-parser';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let text = '';

    if (file.name.endsWith('.pdf')) {
      try {
        // Dynamic import to avoid SSR issues
        const pdfParse = (await import('pdf-parse')).default;
        const result = await pdfParse(buffer);
        text = result.text;
      } catch (e) {
        console.error('PDF parse error:', e);
        text = '';
      }
    } else {
      // Plain text / DOC fallback
      text = buffer.toString('utf-8');
    }

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Could not extract text from the file. Please use a text-based PDF or paste your info manually.' },
        { status: 422 }
      );
    }

    const groqKey = process.env.GROQ_API_KEY;
    const profile = await extractProfileWithAI(text, groqKey);

    return NextResponse.json(profile);
  } catch (err: any) {
    console.error('parse-cv error:', err);
    return NextResponse.json({ error: err.message || 'Parse failed' }, { status: 500 });
  }
}
