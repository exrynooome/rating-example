export interface YearValue {
    year: number;
    value: number | null;
    valueDiff: number | null;
}

export interface FinancialMetric {
    name: string;
    value: number | null;
    valueDiff: number | null;
    values: YearValue[];
}

export interface RequisitesExtra {
    legalForm: string;
    organizationSizeDesc: string;
    entityRegistrationDate: number;
    regAuthorityName: string;
    regAuthorityAddressTxt: string;
    pfrRegistrationNumber: string;
    pfrAuthorityName: string;
    pfrRegistrationDate: number;
    insRegistrationNumber: string;
    insAuthorityName: string;
    insRegistrationDate: number;
}

export interface Fact {
    color: "red" | "yellow" | "green";
    type: string;
    name: string;
    value: string;
    description: string;
}

export interface FactsSummary {
    facts: Fact[];
    colorCount: {
        red: number;
        yellow: number;
        green: number;
        total: number;
    };
}

export interface FinancialStatementsShortSummary {
    year: number;
    revenue: FinancialMetric;
    profit: FinancialMetric;
    accountsPayable: FinancialMetric;
    accountsReceivable: FinancialMetric;
}

export interface RequisitesSummary {
    inn: string;
    ogrn: string;
    kpp: string;
    shortName: string;
    fullName: string;
    dateReg: number;
    status: string;
    authorizedCapitalAmount: number;
    legalAddress: string;
    city: string;
}

export interface CompanyData {
    requisitesSummary: RequisitesSummary;
    requisitesExtra: RequisitesExtra;
    factsSummary: FactsSummary;
    financialStatementsShortSummary: FinancialStatementsShortSummary;
    scrapedAt: string;
    sourceUrl: string;
}