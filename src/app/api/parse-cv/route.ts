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
        // Try reading as text (works for text-based PDFs)
        text = buffer.toString('utf-8').replace(/[^\x20-\x7E\n\r\t]/g, ' ');
      } catch (e) {
        text = '';
      }
    } else {
      // Plain text / DOC
      text = buffer.toString('utf-8');
    }

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Could not extract text. Please paste your info manually using the form.' },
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
