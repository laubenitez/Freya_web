import { NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const recentScores: Array<{
  player: string;
  moves: number;
  seconds: number;
  deckTheme: string;
  createdAt: string;
}> = [];

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      deckThemes: [
        {
          id: "rouge-classic",
          name: "Rouge Clásico",
          cardBackHex: "#9E1B24",
          boardHex: "#F5EFE6",
          suitPrimaryHex: "#9E1B24",
          suitSecondaryHex: "#2B181A",
        },
        {
          id: "vino-velvet",
          name: "Vino Mate",
          cardBackHex: "#5C1322",
          boardHex: "#EFE6DA",
          suitPrimaryHex: "#C9414C",
          suitSecondaryHex: "#1F1214",
        },
      ],
      topScores: recentScores.slice(0, 10),
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      player = "Invitada",
      moves,
      seconds,
      deckTheme = "rouge-classic",
    } = body;

    if (typeof moves !== "number" || typeof seconds !== "number") {
      return NextResponse.json(
        {
          ok: false,
          error: "moves y seconds son obligatorios y deben ser números.",
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const entry = {
      player: String(player).slice(0, 30),
      moves,
      seconds,
      deckTheme,
      createdAt: new Date().toISOString(),
    };

    recentScores.unshift(entry);

    return NextResponse.json(
      { ok: true, saved: entry },
      { status: 201, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido." },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}