import { ExamCourse } from '../types';
import { CA_INTER_SEPT_2026 } from './caInterData';

export const ALL_PRESET_EXAMS: ExamCourse[] = [
  CA_INTER_SEPT_2026,
  {
    id: 'cfa_level_1',
    title: 'CFA Level 1 Exam',
    subtitle: 'Chartered Financial Analyst Level 1 Core Curriculum',
    category: 'CFA_L1',
    subjects: [
      {
        id: 'cfa_eth_quant',
        name: 'Ethical Standards & Quantitative Methods',
        shortName: 'Ethics & Quant',
        code: 'CFA-M1',
        description: 'Code of Ethics, TVM, Hypothesis Testing & Probability',
        iconName: 'ShieldCheck',
        color: 'sky',
        chapters: [
          {
            id: 'cfa_ethics_gips',
            name: 'Code of Ethics & Standards of Professional Conduct',
            subjectId: 'cfa_eth_quant',
            unitNumber: 1,
            concepts: [
              {
                id: 'cfa_std_material_nonpublic',
                name: 'Standard II(A) Material Nonpublic Information',
                description: 'Insider trading rules & Mosaic theory exceptions',
                importance: 'High',
                questionIds: [],
              },
            ],
          },
        ],
      },
      {
        id: 'cfa_fra_corporate',
        name: 'Financial Statement Analysis & Corporate Issuers',
        shortName: 'FSA',
        code: 'CFA-M2',
        description: 'Income Statements, Balance Sheets, Cash Flows & WACC',
        iconName: 'LineChart',
        color: 'violet',
        chapters: [
          {
            id: 'cfa_fsa_revenue',
            name: 'Revenue Recognition & Inventories (IFRS vs US GAAP)',
            subjectId: 'cfa_fra_corporate',
            unitNumber: 1,
            concepts: [
              {
                id: 'fifo_lifo_reserve',
                name: 'FIFO vs LIFO Inventory Conversion',
                description: 'LIFO reserve adjustments to balance sheet and COGS',
                importance: 'High',
                questionIds: [],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ca_final_nov_2026',
    title: 'CA Final Nov 2026',
    subtitle: 'Advanced Professional Practice - Financial Reporting, AFM & Direct Tax',
    category: 'CA_FINAL',
    subjects: [
      {
        id: 'ca_final_fr',
        name: 'Financial Reporting (Ind AS)',
        shortName: 'FR (Ind AS)',
        code: 'FINAL-P1',
        description: 'Comprehensive Ind AS 109 Financial Instruments, Business Combinations & Share Based Payments',
        iconName: 'Coins',
        color: 'rose',
        chapters: [
          {
            id: 'ind_as_109_fin_inst',
            name: 'Ind AS 109: Financial Instruments',
            subjectId: 'ca_final_fr',
            unitNumber: 1,
            concepts: [
              {
                id: 'eir_method_amortised_cost',
                name: 'Effective Interest Rate (EIR) & Amortised Cost',
                description: 'Financial liabilities at amortised cost vs FVTPL',
                importance: 'High',
                questionIds: [],
              },
            ],
          },
        ],
      },
    ],
  },
];
