import { getCached, scrape } from "@/utils/parser";

const OGRN_LIST = [
    "1214700019951",
    "1226000004493",
    "1032700582133",
];

async function getCompany(ogrn: string) {
    try {
        return getCached(ogrn) ?? await scrape(ogrn);
    } catch {
        return null;
    }
}

export default async function Home() {
    const results = await Promise.all(OGRN_LIST.map(getCompany));
    const companies = results.filter(Boolean);

    return (
        <main>
            {companies.map((c) => {
                const r = c!.requisitesSummary;
                const f = c!.financialStatementsShortSummary;
                const risks = c!.factsSummary;
                const fmt = (v: number | null) =>
                    v != null ? `${(v / 1_000_000).toFixed(1)} млн ₽` : "—";

                return (
                    <div key={r.ogrn}>
                        <h1>{r.shortName}</h1>
                        <p>ОГРН: {r.ogrn}</p>
                        <p>Статус: {r.status}</p>
                        <p>Выручка: {fmt(f.revenue.value)}</p>
                        <p>Прибыль: {fmt(f.profit.value)}</p>
                        <p>Факты:</p>
                        {risks.facts.map((fact, i) => (
                            <div key={i}>
                                <h2>{fact.name}</h2>
                                <p>{fact.value}</p>
                            </div>
                        ))}
                        <p>-----------------------</p>
                    </div>
                );
            })}
        </main>
    );
}