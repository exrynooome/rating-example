import * as fs from "fs/promises";
import * as path from "path";
import { CompanyData, FactsSummary, FinancialStatementsShortSummary, RequisitesExtra, RequisitesSummary } from "@/types/types";

const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept-Language": "ru-RU,ru;q=0.9",
    Accept: "text/html,application/xhtml+xml",
};

function extractByKey(html: string, key: string, occurrence = 1): Record<string, unknown> {
    const keyword = `"${key}"`;

    let targetPos = -1;
    if (occurrence === -1) {
        let p = 0;
        while (true) {
            const f = html.indexOf(keyword, p);
            if (f === -1) break;
            targetPos = f;
            p = f + 1;
        }
    } else {
        let p = 0;
        let count = 0;
        while (true) {
            const f = html.indexOf(keyword, p);
            if (f === -1) break;
            if (++count === occurrence) { targetPos = f; break; }
            p = f + 1;
        }
    }

    if (targetPos === -1) throw new Error(`Не найдено "${key}" (вхождение ${occurrence})`);

    const objStart = html.indexOf('{', targetPos);
    let depth = 0;
    for (let i = objStart; i < html.length; i++) {
        if (html[i] === '{') depth++;
        else if (html[i] === '}' && --depth === 0)
            return JSON.parse(html.slice(objStart, i + 1));
    }

    throw new Error(`Не удалось найти конец объекта для "${key}"`);
}

export async function getData(ogrn: string): Promise<CompanyData> {
    const filePath = path.join(process.cwd(), "data", `${ogrn}_latest.json`);

    try {
        const raw = await fs.readFile(filePath, "utf-8");
        const cached = JSON.parse(raw) as CompanyData;
        const age = Date.now() - new Date(cached.scrapedAt).getTime();

        if (age < 24 * 60 * 60 * 1000) {
            return cached;
        }

        return scrape(ogrn);
    } catch {
        return scrape(ogrn);
    }
}

export async function scrape(ogrn: string): Promise<CompanyData> {
    const base = `https://www.tbank.ru/business/contractor/legal/${ogrn}`;

    const [res, factsRes] = await Promise.all([
        fetch(`${base}/`, { headers: HEADERS }),
        fetch(`${base}/facts/`, { headers: HEADERS }),
    ]);

    if (!res.ok) throw new Error(`Т-Банк вернул ${res.status} для ОГРН ${ogrn}`);
    if (!factsRes.ok) throw new Error(`Т-Банк вернул ${factsRes.status} для /facts/`);

    const [html, factsHtml] = await Promise.all([res.text(), factsRes.text()]);

    const requisitesExtra = extractByKey(html, "requisitesExtra") as unknown as RequisitesExtra;
    const requisitesSummary = extractByKey(html, "requisitesSummary", /* последнее */ -1) as unknown as RequisitesSummary;
    const financialStatementsShortSummary = extractByKey(html, "financialStatementsShortSummary", /* последнее */ -1) as unknown as { data: FinancialStatementsShortSummary} ;
    const factsSummary = extractByKey(factsHtml, "factsSummary", 2) as unknown as FactsSummary;

    if (!financialStatementsShortSummary?.data)
        throw new Error("Нет финансовых данных для этой компании");

    const data: CompanyData = {
        requisitesSummary,
        requisitesExtra,
        factsSummary,
        financialStatementsShortSummary: financialStatementsShortSummary.data,
        scrapedAt: new Date().toISOString(),
        sourceUrl: `${base}/`,
    };

    await saveToDisk(data);
    return data;
}

async function saveToDisk(data: CompanyData): Promise<void> {
    const outDir = path.join(process.cwd(), "data");
    await fs.mkdir(outDir, { recursive: true });

    const { inn } = data.requisitesSummary;
    const date = new Date().toISOString().split("T")[0];
    const json = JSON.stringify(data, null, 2);

    await Promise.all([
        fs.writeFile(path.join(outDir, `${inn}_${date}.json`), json, "utf-8"),
        fs.writeFile(path.join(outDir, `${inn}_latest.json`), json, "utf-8"),
    ]);
}
