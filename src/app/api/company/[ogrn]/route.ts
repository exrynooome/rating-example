import { NextRequest, NextResponse } from "next/server";
import { scrape, getCached } from "@/utils/parser";

function isValidOgrn(ogrn: string): boolean {
    return /^\d{13,15}$/.test(ogrn);
}

export async function GET(
    req: NextRequest,
    { params }: { params: { ogrn: string } }
) {
    const { ogrn } = await params;

    if (!isValidOgrn(ogrn)) {
        return NextResponse.json(
            { ok: false, error: "Неверный формат ОГРН (должно быть 13 или 15 цифр)" },
            { status: 400 }
        );
    }

    const forceRefresh = req.nextUrl.searchParams.has("refresh");

    if (!forceRefresh) {
        const cached = getCached(ogrn);
        if (cached) {
            return NextResponse.json({ ok: true, cached: true, data: cached });
        }
    }

    try {
        const data = await scrape(ogrn);
        return NextResponse.json({ ok: true, cached: false, data });
    } catch {
        return NextResponse.json(
            { ok: false, error: "Ошибка парсинга" },
            { status: 502 }
        );
    }
}