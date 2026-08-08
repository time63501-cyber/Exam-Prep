/**
 * CA Inter Group 1 syllabus taxonomy used to auto-tag extracted questions
 * with a subject + chapter, and to drive the keyword-overlap classifier.
 *
 * IMPORTANT: ICAI revises the syllabus/scheme periodically, and I can't
 * verify the current one from here. This reflects the recent-scheme Group 1
 * papers (Advanced Accounting, Corporate & Other Laws, Taxation) as a
 * starting point. Cross-check chapter names against your actual study
 * material's table of contents and edit this file — the classifier is only
 * as good as this config, and you should expect to spend an hour tuning it
 * against your real PDFs before trusting the auto-tagging.
 *
 * `keywords` drive a simple weighted keyword-overlap score — not ML. Add
 * more terms as you see misclassifications land in the review_queue table.
 */

export type Subject = 'advanced-accounting' | 'corporate-and-other-laws' | 'taxation' | 'direct-taxation' | 'indirect-taxation';

export interface ChapterDef {
  id: string;
  subject: Subject;
  name: string;
  keywords: string[]; // lowercase; multi-word phrases are weighted higher by the classifier
}

export const SUBJECTS: Record<Subject, string> = {
  'advanced-accounting': 'Advanced Accounting',
  'corporate-and-other-laws': 'Corporate and Other Laws',
  taxation: 'Taxation (Combined)',
  'direct-taxation': 'Direct Taxation (DT - Income Tax)',
  'indirect-taxation': 'Indirect Taxation (IDT - GST)',
};

export const CHAPTERS: ChapterDef[] = [
  // ---- Advanced Accounting ----
  {
    id: 'aa-as-framework',
    subject: 'advanced-accounting',
    name: 'Introduction to Accounting Standards',
    keywords: ['accounting standard', 'as 1', 'disclosure of accounting policies', 'framework for as'],
  },
  {
    id: 'aa-financial-statements',
    subject: 'advanced-accounting',
    name: 'Financial Statements of Companies',
    keywords: ['schedule iii', 'balance sheet', 'statement of profit and loss', 'company financial statements'],
  },
  {
    id: 'aa-buyback',
    subject: 'advanced-accounting',
    name: 'Buyback and Equity Restructuring',
    keywords: ['buy-back', 'buyback', 'capital redemption reserve', 'equity restructuring'],
  },
  {
    id: 'aa-amalgamation',
    subject: 'advanced-accounting',
    name: 'Amalgamation of Companies',
    keywords: ['amalgamation', 'purchase consideration', 'pooling of interest', 'transferor company', 'transferee company'],
  },
  {
    id: 'aa-internal-reconstruction',
    subject: 'advanced-accounting',
    name: 'Internal Reconstruction',
    keywords: ['internal reconstruction', 'capital reduction', 'reduction of capital'],
  },
  {
    id: 'aa-branch-accounts',
    subject: 'advanced-accounting',
    name: 'Branch and Departmental Accounts',
    keywords: ['branch account', 'head office', 'departmental account', 'inter-branch'],
  },
  {
    id: 'aa-hp-investment',
    subject: 'advanced-accounting',
    name: 'Hire Purchase and Investment Accounts',
    keywords: ['hire purchase', 'installment', 'investment account', 'cum-interest', 'ex-interest'],
  },
  {
    id: 'aa-deferred-tax',
    subject: 'advanced-accounting',
    name: 'Accounting for Deferred Tax',
    keywords: ['deferred tax', 'as 22', 'timing difference', 'deferred tax asset', 'deferred tax liability'],
  },
  {
    id: 'aa-banking-nbfc',
    subject: 'advanced-accounting',
    name: 'Financial Statements of Banking, NBFC, Insurance Companies',
    keywords: ['nbfc', 'banking company', 'npa', 'insurance company accounts'],
  },
  // ---- Corporate and Other Laws ----
  {
    id: 'law-incorporation',
    subject: 'corporate-and-other-laws',
    name: 'Companies Act — Preliminary & Incorporation',
    keywords: ['companies act', 'incorporation', 'memorandum of association', 'articles of association'],
  },
  {
    id: 'law-share-capital',
    subject: 'corporate-and-other-laws',
    name: 'Share Capital and Debentures',
    keywords: ['share capital', 'debenture', 'rights issue', 'sweat equity'],
  },
  {
    id: 'law-deposits',
    subject: 'corporate-and-other-laws',
    name: 'Acceptance of Deposits',
    keywords: ['deposit', 'section 73', 'section 74', 'section 76'],
  },
  {
    id: 'law-charges',
    subject: 'corporate-and-other-laws',
    name: 'Registration of Charges',
    keywords: ['charge', 'registration of charge', 'section 77'],
  },
  {
    id: 'law-management-admin',
    subject: 'corporate-and-other-laws',
    name: 'Management and Administration',
    keywords: ['annual general meeting', 'agm', 'board meeting', 'proxy', 'quorum'],
  },
  {
    id: 'law-dividend',
    subject: 'corporate-and-other-laws',
    name: 'Declaration and Payment of Dividend',
    keywords: ['dividend', 'unpaid dividend account', 'section 123'],
  },
  {
    id: 'law-accounts-audit',
    subject: 'corporate-and-other-laws',
    name: 'Accounts and Audit',
    keywords: ['books of account', 'auditor', 'financial statement', 'section 128'],
  },
  {
    id: 'law-contract-act',
    subject: 'corporate-and-other-laws',
    name: 'The Indian Contract Act, 1872',
    keywords: ['offer', 'acceptance', 'consideration', 'free consent', 'void agreement', 'contingent contract'],
  },
  {
    id: 'law-negotiable-instruments',
    subject: 'corporate-and-other-laws',
    name: 'Negotiable Instruments Act, 1881',
    keywords: ['promissory note', 'bill of exchange', 'cheque', 'dishonour', 'negotiable instrument'],
  },
  {
    id: 'law-general-clauses',
    subject: 'corporate-and-other-laws',
    name: 'General Clauses Act, 1897',
    keywords: ['general clauses act', 'interpretation of statutes'],
  },
  {
    id: 'law-interpretation',
    subject: 'corporate-and-other-laws',
    name: 'Interpretation of Statutes',
    keywords: ['literal rule', 'mischief rule', 'golden rule', 'interpretation of statutes'],
  },
  // ---- Taxation (Combined / Fallback) ----
  {
    id: 'tax-basics',
    subject: 'taxation',
    name: 'Basic Concepts of Income Tax',
    keywords: ['previous year', 'assessment year', 'residential status', 'total income'],
  },
  {
    id: 'tax-salary',
    subject: 'taxation',
    name: 'Income from Salaries',
    keywords: ['salary', 'perquisite', 'gratuity', 'house rent allowance'],
  },
  {
    id: 'tax-house-property',
    subject: 'taxation',
    name: 'Income from House Property',
    keywords: ['house property', 'annual value', 'municipal tax', 'self-occupied property'],
  },
  {
    id: 'tax-pgbp',
    subject: 'taxation',
    name: 'Profits and Gains of Business or Profession',
    keywords: ['depreciation', 'section 43b', 'business income', 'profession income'],
  },
  {
    id: 'tax-capital-gains',
    subject: 'taxation',
    name: 'Capital Gains',
    keywords: ['capital gain', 'cost of acquisition', 'indexation', 'short-term capital asset', 'long-term capital asset'],
  },
  {
    id: 'tax-other-sources',
    subject: 'taxation',
    name: 'Income from Other Sources',
    keywords: ['income from other sources', 'dividend income', 'interest income', 'gift'],
  },
  {
    id: 'tax-clubbing-setoff',
    subject: 'taxation',
    name: 'Clubbing of Income & Set-off / Carry Forward of Losses',
    keywords: ['clubbing of income', 'set off', 'carry forward of losses'],
  },
  {
    id: 'tax-deductions',
    subject: 'taxation',
    name: 'Deductions from Total Income',
    keywords: ['section 80c', 'section 80d', 'chapter vi-a', 'deduction from gross total income'],
  },
  {
    id: 'tax-gst-basics',
    subject: 'taxation',
    name: 'GST — Basic Concepts and Levy',
    keywords: ['gst', 'supply', 'input tax credit', 'reverse charge', 'composition scheme'],
  },
  {
    id: 'tax-gst-procedure',
    subject: 'taxation',
    name: 'GST — Registration, Returns, and Payment',
    keywords: ['gst registration', 'gstr', 'e-way bill', 'gst return'],
  },
  // ---- Direct Taxation (DT) ----
  {
    id: 'dt-basics',
    subject: 'direct-taxation',
    name: 'Basic Concepts & Residential Status',
    keywords: ['previous year', 'assessment year', 'residential status', 'ordinary resident', 'non resident', 'section 6'],
  },
  {
    id: 'dt-salary',
    subject: 'direct-taxation',
    name: 'Salaries',
    keywords: ['salary', 'perquisite', 'gratuity', 'house rent allowance', 'section 15', 'section 16', 'section 17'],
  },
  {
    id: 'dt-house-property',
    subject: 'direct-taxation',
    name: 'House Property',
    keywords: ['house property', 'annual value', 'municipal tax', 'section 22', 'section 24'],
  },
  {
    id: 'dt-pgbp',
    subject: 'direct-taxation',
    name: 'Profits and Gains of Business or Profession (PGBP)',
    keywords: ['pgbp', 'depreciation', 'section 32', 'section 43b', 'section 44ad', 'presumptive taxation'],
  },
  {
    id: 'dt-capital-gains',
    subject: 'direct-taxation',
    name: 'Capital Gains',
    keywords: ['capital gain', 'section 45', 'section 50c', 'section 54', 'indexation', 'ltcg', 'stcg'],
  },
  {
    id: 'dt-other-sources',
    subject: 'direct-taxation',
    name: 'Income from Other Sources (IFOS)',
    keywords: ['income from other sources', 'section 56', 'dividend', 'family pension', 'gift'],
  },
  {
    id: 'dt-deductions-tds',
    subject: 'direct-taxation',
    name: 'Chapter VI-A Deductions, TDS & TCS',
    keywords: ['section 80c', 'section 80d', 'tds', 'tcs', 'section 194c', 'section 194j', 'advance tax'],
  },
  // ---- Indirect Taxation (IDT - GST) ----
  {
    id: 'idt-supply-levy',
    subject: 'indirect-taxation',
    name: 'Concept of Supply & Charge of GST',
    keywords: ['supply', 'section 7', 'schedule i', 'schedule ii', 'schedule iii', 'reverse charge', 'composition levy', 'section 9'],
  },
  {
    id: 'idt-exemption',
    subject: 'indirect-taxation',
    name: 'Exemptions from GST',
    keywords: ['exemption', 'notification 12/2017', 'exempt supply', 'charitable activities'],
  },
  {
    id: 'idt-time-place-value',
    subject: 'indirect-taxation',
    name: 'Time, Place & Value of Supply',
    keywords: ['time of supply', 'section 12', 'section 13', 'value of supply', 'section 15', 'transaction value'],
  },
  {
    id: 'idt-itc',
    subject: 'indirect-taxation',
    name: 'Input Tax Credit (ITC)',
    keywords: ['input tax credit', 'itc', 'section 16', 'section 17', 'blocked credit', 'rule 42', 'rule 43'],
  },
  {
    id: 'idt-registration-returns',
    subject: 'indirect-taxation',
    name: 'Registration, Tax Invoice, Payment & Returns',
    keywords: ['gst registration', 'section 22', 'section 24', 'tax invoice', 'e-way bill', 'gstr-1', 'gstr-3b', 'electronic cash ledger'],
  },

];

export function chapterById(id: string): ChapterDef | undefined {
  return CHAPTERS.find((c) => c.id === id);
}
