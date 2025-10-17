import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  try {
    const scores = await prisma.score.findMany();
    return NextResponse.json(scores); // ✅ dùng NextResponse thay vì Response
  } catch (err) {
    console.error('GET /api/scores error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, score } = await req.json();

    // Kiểm tra input hợp lệ
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Invalid player name' }, { status: 400 });
    }

    if (typeof score !== 'number' || isNaN(score)) {
      return NextResponse.json({ error: 'Invalid score value' }, { status: 400 });
    }

    const existingPlayer = await prisma.score.findUnique({
      where: { name },
    });

    let data;
    if (existingPlayer) {
      if (score > existingPlayer.score) {
        data = await prisma.score.update({
          where: { name },
          data: { score },
        });
      } else {
        data = existingPlayer;
      }
    } else {
      data = await prisma.score.create({
        data: { name, score },
      });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('POST /api/scores error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
