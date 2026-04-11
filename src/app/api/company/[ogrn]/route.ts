import { getData } from "@/utils/parser";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ ogrn: string }> }
) {
    const { ogrn } = await params;

    if (!/^\d{13}(\d{2})?$/.test(ogrn)) {
        return Response.json(
            { ok: false, error: "Неверный формат ОГРН" },
            { status: 400 }
        );
    }

    try {
        const data = await getData(ogrn);
        return Response.json({ ok: true, data });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Ошибка парсинга";
        return Response.json({ ok: false, error: message }, { status: 502 });
    }
}