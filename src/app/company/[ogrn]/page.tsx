import { scrape, getCached } from "@/utils/parser";

interface Props {
    params: Promise<{ ogrn: string }>;
}

export default async function CompanyPage({ params }: Props) {
    const { ogrn } = await params;
    const data = getCached(ogrn) ?? await scrape(ogrn);

    return (
        <main>
            <h1>{data.requisitesSummary.shortName}</h1>
            <p>ИНН: {data.requisitesSummary.inn}</p>
            <p>Статус: {data.requisitesSummary.status}</p>
            <p>Выручка: {data.financialStatementsShortSummary.revenue.value}р</p>
            <p>Прибыль: {data.financialStatementsShortSummary.profit.value}р</p>
            {data.factsSummary.facts.map((fact, i) => (
                <div key={i}>
                    <h2>{fact.name}</h2>
                    <p>{fact.value}</p>
                </div>
            ))}
        </main>
    );
}