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

    if (file.name.toLowerCase().endsWith('.pdf')) {
      try {
        // Use unpdf — works on both Node and Edge, no native bindings needed
        const { extractText } = await import('unpdf');
        const uint8 = new Uint8Array(buffer);
        const { text: extracted } = await extractText(uint8, { mergePages: true });
        text = extracted || '';
      } catch (e) {
        console.error('unpdf error:', e);
        // Last resort: strip binary and keep printable ASCII
        text = buffer.toString('latin1').replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s{3,}/g, ' ');
      }
    } else {
      text = buffer.toString('utf-8');
    }

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Could not extract text from this PDF. Please use "Fill manually" instead.' },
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
