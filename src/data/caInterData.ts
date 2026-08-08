import { ExamCourse } from '../types';

export const CA_INTER_SEPT_2026: ExamCourse = {
  id: 'ca_inter_sept_2026',
  title: 'CA Intermediate Sept 2026',
  subtitle: 'Target Exam Prep for Group 1 - Tax, Law & Adv Accounts',
  category: 'CA_INTER',
  targetExamDate: '2026-09-15',
  subjects: [
    {
      id: 'taxation',
      name: 'Taxation (DT & IDT/GST)',
      shortName: 'Taxation',
      code: 'PAPER-3',
      description: 'Direct Tax (Income Tax Act 1961) & Indirect Tax (GST Act 2017)',
      iconName: 'Calculator',
      color: 'emerald',
      chapters: [
        // DIRECT TAXATION
        {
          id: 'dt_ch1_basic_concepts',
          name: 'DT Ch 1: Basic Concepts & Rates of Tax',
          subjectId: 'taxation',
          unitNumber: 1,
          concepts: [
            {
              id: 'dt_rates_and_surcharge',
              name: 'Tax Rates, Surcharge & Sec 87A Rebate',
              description: 'Default regime Sec 115BAC vs Optional normal regime tax slabs, surcharge, marginal relief',
              importance: 'High',
              icaiReference: 'Income Tax Chapter 1',
              questionIds: ['tax_q_basic_1', 'tax_q_basic_2'],
            },
          ],
        },
        {
          id: 'dt_ch2_residence_scope',
          name: 'DT Ch 2: Residence & Scope of Total Income',
          subjectId: 'taxation',
          unitNumber: 2,
          concepts: [
            {
              id: 'sec_6_1_residence_individual',
              name: 'Basic Conditions of Residence Sec 6(1) & CDC Crew Rule',
              description: '182 days rule, CDC exclusion rule for ship crew, employment abroad exception',
              importance: 'High',
              icaiReference: 'Income Tax Chapter 2 - Sec 6',
              questionIds: ['tax_q1', 'tax_q2_desc'],
            },
            {
              id: 'sec_6_1a_deemed_resident',
              name: 'Deemed Resident Sec 6(1A) & RNOR Status',
              description: 'Indian citizen with total income > 15 Lakhs not liable to tax elsewhere',
              importance: 'High',
              icaiReference: 'Finance Act Amendment - Sec 6(1A)',
              questionIds: ['tax_q3_pyq'],
            },
          ],
        },
        {
          id: 'dt_ch3_heads_salaries',
          name: 'DT Ch 3 Unit 1: Income from Salaries',
          subjectId: 'taxation',
          unitNumber: 3,
          concepts: [
            {
              id: 'salaries_perquisites_hra',
              name: 'Allowances (HRA), Perquisites & Standard Deduction Sec 16',
              description: 'Sec 10(13A) HRA exemption, Sec 17 perquisites valuation, Sec 16 standard deduction',
              importance: 'High',
              questionIds: ['tax_q_salary_1'],
            },
          ],
        },
        {
          id: 'dt_ch3_heads_hp',
          name: 'DT Ch 3 Unit 2: Income from House Property',
          subjectId: 'taxation',
          unitNumber: 4,
          concepts: [
            {
              id: 'hp_annual_value_interest',
              name: 'GAV, NAV, Sec 24(a) Standard Deduction & Sec 24(b) Interest',
              description: 'Self-occupied Rs 2,00,000 interest cap vs Let-out property net annual value',
              importance: 'High',
              questionIds: ['tax_q_hp_1'],
            },
          ],
        },
        {
          id: 'dt_ch3_heads_pgbp',
          name: 'DT Ch 3 Unit 3: Profits & Gains of Business or Profession (PGBP)',
          subjectId: 'taxation',
          unitNumber: 5,
          concepts: [
            {
              id: 'presumptive_taxation_44ad',
              name: 'Presumptive Taxation Sec 44AD / 44ADA & Audit Sec 44AB',
              description: '8%/6% gross receipts for business, 50% for specified professionals, cash disallowance 40A(3)',
              importance: 'High',
              icaiReference: 'PGBP - Sec 44AD, 44ADA, 44AB',
              questionIds: ['tax_q5_desc'],
            },
          ],
        },
        {
          id: 'dt_ch3_heads_capital_gains',
          name: 'DT Ch 3 Unit 4: Capital Gains',
          subjectId: 'taxation',
          unitNumber: 6,
          concepts: [
            {
              id: 'cg_stcg_ltcg_exemptions',
              name: 'STCG Sec 111A, LTCG Sec 112A & Exemptions Sec 54/54F',
              description: 'Cost inflation index, slump sale Sec 50B, Sec 54 residential house reinvestment',
              importance: 'High',
              questionIds: ['tax_q_cg_1'],
            },
          ],
        },
        {
          id: 'dt_ch3_heads_other_sources',
          name: 'DT Ch 3 Unit 5: Income from Other Sources',
          subjectId: 'taxation',
          unitNumber: 7,
          concepts: [
            {
              id: 'ios_gift_taxability_56_2_x',
              name: 'Taxability of Gifts & Casual Income Sec 56(2)(x)',
              description: 'Rs 50,000 threshold for cash, immovable property & movable property gifts',
              importance: 'Medium',
              questionIds: ['tax_q_ios_1'],
            },
          ],
        },
        {
          id: 'dt_ch4_clubbing',
          name: 'DT Ch 4: Clubbing of Income',
          subjectId: 'taxation',
          unitNumber: 8,
          concepts: [
            {
              id: 'clubbing_spouse_minor',
              name: 'Clubbing Income of Spouse & Minor Child Sec 64',
              description: 'Transfer without adequate consideration, minor child Rs 1,500 exemption per child',
              importance: 'Medium',
              questionIds: ['tax_q_clubbing_1'],
            },
          ],
        },
        {
          id: 'dt_ch5_set_off_losses',
          name: 'DT Ch 5: Set-off and Carry Forward of Losses',
          subjectId: 'taxation',
          unitNumber: 9,
          concepts: [
            {
              id: 'inter_source_inter_head_loss',
              name: 'Inter-Source (Sec 70) & Inter-Head (Sec 71) Adjustments',
              description: 'Speculation loss, house property loss Rs 2 Lakhs cap, PGBP loss cannot offset Salary',
              importance: 'High',
              questionIds: ['tax_q_loss_1'],
            },
          ],
        },
        {
          id: 'dt_ch6_deductions',
          name: 'DT Ch 6: Deductions from Gross Total Income (Chapter VI-A)',
          subjectId: 'taxation',
          unitNumber: 10,
          concepts: [
            {
              id: 'deductions_80c_80d_80tta',
              name: 'Sec 80C, 80CCC, 80CCD, 80D Mediclaim & 80TTA/80TTB',
              description: 'Rs 1.5 Lakhs limit Sec 80C, mediclaim parents Rs 50k, NPS additional 50k Sec 80CCD(1B)',
              importance: 'High',
              questionIds: ['tax_q_ded_1'],
            },
          ],
        },
        {
          id: 'dt_ch7_tds_tcs_advance_tax',
          name: 'DT Ch 7: Advance Tax, TDS & TCS',
          subjectId: 'taxation',
          unitNumber: 11,
          concepts: [
            {
              id: 'tds_rates_194c_194j_194q',
              name: 'TDS Rates Sec 194C, 194J, 194Q & Advance Tax Installments',
              description: '15%, 45%, 75%, 100% advance tax dates, TDS on purchase of goods Sec 194Q',
              importance: 'High',
              questionIds: ['tax_q_tds_1'],
            },
          ],
        },
        {
          id: 'dt_ch8_returns_assessment',
          name: 'DT Ch 8: Return of Income & Self-Assessment',
          subjectId: 'taxation',
          unitNumber: 12,
          concepts: [
            {
              id: 'returns_due_dates_139_1',
              name: 'Due Dates Sec 139(1), Belated Sec 139(4) & Updated Return 139(8A)',
              description: 'July 31st vs Oct 31st due dates, updated return within 24 months from end of AY',
              importance: 'Medium',
              questionIds: ['tax_q_roi_1'],
            },
          ],
        },
        {
          id: 'dt_ch9_tax_computation',
          name: 'DT Ch 9: Income Tax Liability - Computation & Optimisation',
          subjectId: 'taxation',
          unitNumber: 13,
          concepts: [
            {
              id: 'computation_total_income',
              name: 'Comprehensive Total Income & Tax Liability Computation',
              description: 'Aggregate heads of income, chapter VI-A, Sec 115BAC comparison and net tax payable',
              importance: 'High',
              questionIds: ['tax_q_comp_1'],
            },
          ],
        },

        // INDIRECT TAXATION (GST)
        {
          id: 'gst_ch1_intro',
          name: 'GST Ch 1: GST in India - An Introduction',
          subjectId: 'taxation',
          unitNumber: 14,
          concepts: [
            {
              id: 'gst_framework_council',
              name: 'Dual GST Model, Constitutional Provisions & GST Council',
              description: 'Article 246A, CGST/SGST/IGST structure, Article 279A GST Council role',
              importance: 'Medium',
              questionIds: ['gst_q_intro_1'],
            },
          ],
        },
        {
          id: 'gst_ch2_supply',
          name: 'GST Ch 2: Supply under GST (Sec 7)',
          subjectId: 'taxation',
          unitNumber: 15,
          concepts: [
            {
              id: 'supply_without_consideration_sched1',
              name: 'Schedule I - Supply without Consideration & Employer Gifts',
              description: 'Permanent transfer of business assets, related person gifts threshold Rs 50,000',
              importance: 'High',
              icaiReference: 'CGST Act 2017 - Sec 7(1)(c) & Sched I',
              questionIds: ['tax_q8_desc_pyq'],
            },
          ],
        },
        {
          id: 'gst_ch3_charge_composition',
          name: 'GST Ch 3: Charge of GST & Composition Levy (Sec 9 & 10)',
          subjectId: 'taxation',
          unitNumber: 16,
          concepts: [
            {
              id: 'composition_scheme_sec_10',
              name: 'Composition Scheme Sec 10 Thresholds & Rates',
              description: 'Rs 1.5 Crore / Rs 75 Lakhs threshold, 1% manufacturer/trader, 5% restaurant, 6% service',
              importance: 'High',
              questionIds: ['gst_q_charge_1'],
            },
          ],
        },
        {
          id: 'gst_ch4_place_of_supply',
          name: 'GST Ch 4: Place of Supply (Sec 10-14 of IGST Act)',
          subjectId: 'taxation',
          unitNumber: 17,
          concepts: [
            {
              id: 'pos_goods_services',
              name: 'Place of Supply of Goods Sec 10 & Services Sec 12/13',
              description: 'Location of goods at termination of movement, immovable property, performance services',
              importance: 'High',
              questionIds: ['gst_q_pos_1'],
            },
          ],
        },
        {
          id: 'gst_ch5_exemptions',
          name: 'GST Ch 5: Exemptions from GST',
          subjectId: 'taxation',
          unitNumber: 18,
          concepts: [
            {
              id: 'exempt_services_notification_12',
              name: 'Exempt Services - Health, Education, Agri & Transport',
              description: 'Notification 12/2017 CT(R) healthcare services, educational institutions, GTA exemptions',
              importance: 'High',
              questionIds: ['gst_q_exemption_1'],
            },
          ],
        },
        {
          id: 'gst_ch6_time_of_supply',
          name: 'GST Ch 6: Time of Supply (Sec 12 & 13)',
          subjectId: 'taxation',
          unitNumber: 19,
          concepts: [
            {
              id: 'tos_goods_services_fcm_rcm',
              name: 'Time of Supply for Goods & Services (FCM & RCM)',
              description: 'Date of issue of invoice vs last date required under Sec 31 vs date of receipt of payment',
              importance: 'High',
              questionIds: ['gst_q_tos_1'],
            },
          ],
        },
        {
          id: 'gst_ch7_value_of_supply',
          name: 'GST Ch 7: Value of Supply (Sec 15)',
          subjectId: 'taxation',
          unitNumber: 20,
          concepts: [
            {
              id: 'transaction_value_inclusions_discounts',
              name: 'Transaction Value Sec 15 Inclusions & Discounts',
              description: 'Inclusion of incidental expenses, subsidies; pre-supply discounts vs post-supply discounts',
              importance: 'High',
              questionIds: ['gst_q_vos_1'],
            },
          ],
        },
        {
          id: 'gst_ch8_itc',
          name: 'GST Ch 8: Input Tax Credit (ITC - Sec 16 to 18)',
          subjectId: 'taxation',
          unitNumber: 21,
          concepts: [
            {
              id: 'blocked_credit_17_5',
              name: 'Blocked Credit under Sec 17(5) - Motor Vehicles & Insurance',
              description: 'Seating capacity <= 13 seats blocked credit vs > 13 seats allowed credit',
              importance: 'High',
              icaiReference: 'CGST Act - Sec 17(5)',
              questionIds: ['tax_q10_desc'],
            },
          ],
        },
        {
          id: 'gst_ch9_registration',
          name: 'GST Ch 9: Registration (Sec 22-30)',
          subjectId: 'taxation',
          unitNumber: 22,
          concepts: [
            {
              id: 'registration_thresholds_mandatory_24',
              name: 'Turnover Thresholds (10L/20L/40L) & Compulsory Sec 24',
              description: 'Exclusive goods supply Rs 40 Lakhs cap, inter-state supply compulsory registration Sec 24',
              importance: 'High',
              questionIds: ['gst_q_reg_1'],
            },
          ],
        },
        {
          id: 'gst_ch10_tax_invoice_debit_credit_notes',
          name: 'GST Ch 10: Tax Invoice, Credit & Debit Notes (Sec 31-34)',
          subjectId: 'taxation',
          unitNumber: 23,
          concepts: [
            {
              id: 'tax_invoice_time_limits_e_invoicing',
              name: 'Time Limits for Invoice & Credit/Debit Notes Provisions',
              description: 'Continuous supply of goods/services, e-invoicing Applicability, credit note deadline 30th Nov',
              importance: 'Medium',
              questionIds: ['gst_q_inv_1'],
            },
          ],
        },
        {
          id: 'gst_ch11_accounts_records',
          name: 'GST Ch 11: Accounts and Records (Sec 35 & 36)',
          subjectId: 'taxation',
          unitNumber: 24,
          concepts: [
            {
              id: 'retention_period_accounts_68_months',
              name: 'Mandatory Records & Retention Period (72 Months)',
              description: '6 years retention from due date of annual return for books of accounts at principal place of business',
              importance: 'Medium',
              questionIds: ['gst_q_acc_1'],
            },
          ],
        },
        {
          id: 'gst_ch12_eway_bill',
          name: 'GST Ch 12: E-Way Bill (Rule 138)',
          subjectId: 'taxation',
          unitNumber: 25,
          concepts: [
            {
              id: 'eway_bill_threshold_50k_distance_validity',
              name: 'Rs 50,000 Consignment Threshold & Validity Period',
              description: '100 km per day for non-over dimensional cargo, 20 km for over dimensional cargo',
              importance: 'High',
              questionIds: ['gst_q_eway_1'],
            },
          ],
        },
        {
          id: 'gst_ch13_payment_of_tax',
          name: 'GST Ch 13: Payment of Tax (Sec 49)',
          subjectId: 'taxation',
          unitNumber: 26,
          concepts: [
            {
              id: 'electronic_ledgers_itc_utilization_order',
              name: 'Electronic Cash, Credit & Liability Ledgers & ITC Set-off Order',
              description: 'IGST credit must be fully exhausted first against IGST, CGST, SGST in any proportion',
              importance: 'High',
              questionIds: ['gst_q_pay_1'],
            },
          ],
        },
        {
          id: 'gst_ch14_tds_tcs_gst',
          name: 'GST Ch 14: Tax Deduction (Sec 51) & Collection (Sec 52)',
          subjectId: 'taxation',
          unitNumber: 27,
          concepts: [
            {
              id: 'gst_tds_2_percent_govt_contracts',
              name: 'GST TDS 2% on Govt Contracts > Rs 2.5 Lakhs',
              description: 'Department of Central/State Govt contracts exceeding Rs 2.5 Lakhs net value',
              importance: 'Medium',
              questionIds: ['gst_q_tds_1'],
            },
          ],
        },
        {
          id: 'gst_ch15_returns',
          name: 'GST Ch 15: Returns (Sec 37-48)',
          subjectId: 'taxation',
          unitNumber: 28,
          concepts: [
            {
              id: 'gstr1_gstr3b_qrmp_scheme',
              name: 'GSTR-1, GSTR-3B & QRMP Scheme with IFF',
              description: 'Monthly GSTR-1 & 3B due dates, QRMP quarterly filing with monthly Invoice Furnishing Facility',
              importance: 'High',
              questionIds: ['gst_q_ret_1'],
            },
          ],
        },
      ],
    },
    {
      id: 'corporate_law',
      name: 'Corporate and Other Laws',
      shortName: 'Law',
      code: 'PAPER-2',
      description: 'Companies Act 2013, LLP Act 2008, General Clauses Act & Interpretation of Statutes',
      iconName: 'Scale',
      color: 'indigo',
      chapters: [
        // MODULE 1: COMPANY LAW
        {
          id: 'law_ch1_preliminary',
          name: 'Law Ch 1: Preliminary (Sec 1-2)',
          subjectId: 'corporate_law',
          unitNumber: 1,
          concepts: [
            {
              id: 'company_definitions_holding_subsidiary',
              name: 'Company Definitions, Holding, Subsidiary & Associate Company',
              description: 'Sec 2(46) holding, Sec 2(87) subsidiary (control > 50% voting power), Sec 2(6) associate (>= 20%)',
              importance: 'High',
              icaiReference: 'Companies Act 2013 Sec 2',
              questionIds: ['law_q_prelim_1'],
            },
          ],
        },
        {
          id: 'law_ch2_incorporation',
          name: 'Law Ch 2: Incorporation of Company & Matters Incidental (Sec 3-22)',
          subjectId: 'corporate_law',
          unitNumber: 2,
          concepts: [
            {
              id: 'doctrine_ultra_vires',
              name: 'Doctrine of Ultra Vires & Rule of Indoor Management (Turquand Rule)',
              description: 'Acts beyond MOA void, protection of outsiders, exception of suspicion of irregularity',
              importance: 'High',
              icaiReference: 'Companies Act Chapter 2',
              questionIds: ['law_q1_desc'],
            },
          ],
        },
        {
          id: 'law_ch3_prospectus',
          name: 'Law Ch 3: Prospectus and Allotment of Securities (Sec 23-42)',
          subjectId: 'corporate_law',
          unitNumber: 3,
          concepts: [
            {
              id: 'shelf_red_herring_private_placement_42',
              name: 'Shelf Prospectus Sec 31, Red Herring Sec 32 & Private Placement Sec 42',
              description: 'Shelf validity 1 year, private placement max 200 persons in a FY, return of allotment PAS-3',
              importance: 'High',
              questionIds: ['law_q_prospectus_1'],
            },
          ],
        },
        {
          id: 'law_ch4_share_capital',
          name: 'Law Ch 4: Share Capital and Debentures (Sec 43-72)',
          subjectId: 'corporate_law',
          unitNumber: 4,
          concepts: [
            {
              id: 'sweat_equity_dvr_buyback_provisions',
              name: 'Differential Voting Rights (DVR), Sweat Equity Sec 54 & Buyback Sec 68',
              description: 'Sweat equity cap 15% per year, buyback 25% of paid up capital + free reserves',
              importance: 'High',
              questionIds: ['law_q_shares_1'],
            },
          ],
        },
        {
          id: 'law_ch5_deposits',
          name: 'Law Ch 5: Acceptance of Deposits by Companies (Sec 73-76A)',
          subjectId: 'corporate_law',
          unitNumber: 5,
          concepts: [
            {
              id: 'prohibition_acceptance_deposits_73',
              name: 'Prohibition on Acceptance of Deposits Sec 73 & Eligible Company Sec 76',
              description: 'Net Worth >= 100 Cr or Turnover >= 500 Cr for public deposits, 35% limit from members',
              importance: 'High',
              icaiReference: 'Companies Act Chapter 5 - Deposits',
              questionIds: ['law_q4_desc_pyq'],
            },
          ],
        },
        {
          id: 'law_ch6_charges',
          name: 'Law Ch 6: Registration of Charges (Sec 77-87)',
          subjectId: 'corporate_law',
          unitNumber: 6,
          concepts: [
            {
              id: 'registration_of_charges_30_days_chg1',
              name: 'Duty to Register Charges within 30 Days (Form CHG-1/CHG-9)',
              description: 'Creation/modification of charge, extension up to 60 days with ad-valorem fees',
              importance: 'High',
              questionIds: ['law_q_charges_1'],
            },
          ],
        },

        // MODULE 2: MANAGEMENT, ACCOUNTS & AUDIT
        {
          id: 'law_ch7_management_admin',
          name: 'Law Ch 7: Management & Administration (Sec 88-122)',
          subjectId: 'corporate_law',
          unitNumber: 7,
          concepts: [
            {
              id: 'agm_timeline_sec_96',
              name: 'Annual General Meeting (AGM) Sec 96, Quorum Sec 103 & Proxies Sec 105',
              description: 'First AGM within 9 months, subsequent within 6 months, quorum public company 5/15/30 members',
              importance: 'High',
              icaiReference: 'Sec 96, 103, 105 Companies Act',
              questionIds: ['law_q_agm_1'],
            },
          ],
        },
        {
          id: 'law_ch8_dividend',
          name: 'Law Ch 8: Declaration & Payment of Dividend (Sec 123-127)',
          subjectId: 'corporate_law',
          unitNumber: 8,
          concepts: [
            {
              id: 'declaration_dividend_unpaid_dividend_account',
              name: 'Source of Dividend Sec 123 & Unpaid Dividend Account (UDA) Sec 124',
              description: 'Transfer to UDA within 7 days after 30 days expiry, transfer to IEPF after 7 years',
              importance: 'High',
              questionIds: ['law_q_dividend_1'],
            },
          ],
        },
        {
          id: 'law_ch9_accounts_companies',
          name: 'Law Ch 9: Accounts of Companies (Sec 128-138)',
          subjectId: 'corporate_law',
          unitNumber: 9,
          concepts: [
            {
              id: 'csr_sec_135_internal_audit_138',
              name: 'Corporate Social Responsibility (CSR) Sec 135 & Internal Audit Sec 138',
              description: 'CSR 2% average net profit of 3 preceding FYs if Net Worth >= 500 Cr, Turnover >= 1000 Cr, Net Profit >= 5 Cr',
              importance: 'High',
              questionIds: ['law_q_csr_1'],
            },
          ],
        },
        {
          id: 'law_ch10_audit_auditors',
          name: 'Law Ch 10: Audit and Auditors (Sec 139-148)',
          subjectId: 'corporate_law',
          unitNumber: 10,
          concepts: [
            {
              id: 'rotation_of_auditors_139_2',
              name: 'Rotation of Auditors Sec 139(2) & Disqualifications Sec 141(3)',
              description: 'Individual 1 term of 5 yrs, firm 2 terms of 5 yrs, mandatory 5-year cooling off period',
              importance: 'High',
              icaiReference: 'Sec 139 & 141 Companies Act 2013',
              questionIds: ['law_q8_desc_pyq'],
            },
          ],
        },
        {
          id: 'law_ch11_foreign_companies',
          name: 'Law Ch 11: Companies Incorporated Outside India (Sec 379-393)',
          subjectId: 'corporate_law',
          unitNumber: 11,
          concepts: [
            {
              id: 'foreign_company_registration_fc1',
              name: 'Definition Sec 2(42), Filing FC-1 within 30 Days & Section 381 Accounts',
              description: 'Place of business in India (physical/electronic), delivery of documents to ROC Delhi',
              importance: 'Medium',
              questionIds: ['law_q_foreign_1'],
            },
          ],
        },

        // MODULE 3: OTHER LAWS
        {
          id: 'law_ch12_llp_act',
          name: 'Law Ch 12: The Limited Liability Partnership Act, 2008',
          subjectId: 'corporate_law',
          unitNumber: 12,
          concepts: [
            {
              id: 'llp_incorporation_designated_partners',
              name: 'Designated Partners Sec 7, LLP Agreement & Small LLP Concept',
              description: 'At least 2 designated partners (at least 1 resident in India), Form FiLLiP',
              importance: 'High',
              questionIds: ['law_q_llp_1'],
            },
          ],
        },
        {
          id: 'law_other_general_clauses',
          name: 'Other Laws Ch 1: The General Clauses Act, 1897',
          subjectId: 'corporate_law',
          unitNumber: 13,
          concepts: [
            {
              id: 'general_clauses_definitions_sec_3',
              name: 'Definitions Sec 3, Service by Post Sec 27 & Computation of Time Sec 9',
              description: 'Affidavit, Document, Immovable property, presumption of service by registered post',
              importance: 'High',
              questionIds: ['law_q_gca_1'],
            },
          ],
        },
        {
          id: 'law_other_interpretation_statutes',
          name: 'Other Laws Ch 2: Interpretation of Statutes',
          subjectId: 'corporate_law',
          unitNumber: 14,
          concepts: [
            {
              id: 'rules_of_interpretation_literal_mischief',
              name: 'Literal Rule, Mischief Rule (Heydon Case) & Golden Rule',
              description: 'Internal aids (preamble, marginal notes) vs External aids (parliamentary debates, dictionaries)',
              importance: 'High',
              questionIds: ['law_q_interp_1'],
            },
          ],
        },
        {
          id: 'law_other_fema_1999',
          name: 'Other Laws Ch 3: The Foreign Exchange Management Act, 1999 (FEMA)',
          subjectId: 'corporate_law',
          unitNumber: 15,
          concepts: [
            {
              id: 'fema_current_vs_capital_account',
              name: 'Person Resident in India Sec 2(v), Current Account Sec 5 vs Capital Account Sec 6',
              description: '182 days stay rule under FEMA, LRS limit $250,000 per financial year for individuals',
              importance: 'High',
              questionIds: ['law_q_fema_1'],
            },
          ],
        },
      ],
    },
    {
      id: 'advanced_accounts',
      name: 'Advanced Accounting',
      shortName: 'Adv Accounts',
      code: 'PAPER-1',
      description: 'Accounting Standards (AS), Company Financial Statements, Amalgamation & Consolidated Accounts',
      iconName: 'BookOpen',
      color: 'amber',
      chapters: [
        // MODULE 1: ACCOUNTING STANDARDS INTRO & PRESENTATION
        {
          id: 'acc_ch1_intro_as',
          name: 'Adv Acc Ch 1: Introduction to Accounting Standards',
          subjectId: 'advanced_accounts',
          unitNumber: 1,
          concepts: [
            {
              id: 'as_setting_process_icai_ifrs',
              name: 'AS Board (ASB) Setting Process, Convergence to Ind AS & IFRS',
              description: 'Harmonization of accounting policies, Carve-outs / Carve-ins in Ind AS',
              importance: 'Medium',
              questionIds: ['acc_q_intro_1'],
            },
          ],
        },
        {
          id: 'acc_ch2_framework',
          name: 'Adv Acc Ch 2: Framework for Preparation of Financial Statements',
          subjectId: 'advanced_accounts',
          unitNumber: 2,
          concepts: [
            {
              id: 'acc_framework_going_concern_accrual',
              name: 'Fundamental Accounting Assumptions (Going Concern, Consistency, Accrual)',
              description: 'Elements of financial statements: Asset, Liability, Equity, Income, Expense measurement',
              importance: 'Medium',
              questionIds: ['acc_q_framework_1'],
            },
          ],
        },
        {
          id: 'acc_ch3_applicability_as',
          name: 'Adv Acc Ch 3: Applicability of Accounting Standards',
          subjectId: 'advanced_accounts',
          unitNumber: 3,
          concepts: [
            {
              id: 'as_applicability_sme_tier_1_2_3_4',
              name: 'Applicability to Corporate & Non-Corporate Entities (Level I, II, III, IV)',
              description: 'Exemptions and relaxations to Micro, Small and Medium Enterprises (MSMEs)',
              importance: 'Medium',
              questionIds: ['acc_q_app_1'],
            },
          ],
        },
        {
          id: 'acc_ch4_presentation_as',
          name: 'Adv Acc Ch 4: Presentation & Disclosures Based AS (AS 1, 3, 17, 18, 20, 24, 25)',
          subjectId: 'advanced_accounts',
          unitNumber: 4,
          concepts: [
            {
              id: 'as_1_3_17_18_20_presentation',
              name: 'AS 1 Policies, AS 3 Cash Flow, AS 17 Segment, AS 18 Related Party, AS 20 EPS',
              description: 'Basic EPS vs Diluted EPS AS 20, Operating vs Investing vs Financing Cash Flows AS 3',
              importance: 'High',
              questionIds: ['acc_q_as20_1'],
            },
          ],
        },

        // MODULE 2: ASSETS, LIABILITIES & CONSOLIDATION
        {
          id: 'acc_ch5_assets_as',
          name: 'Adv Acc Ch 5: Assets Based AS (AS 2, 10, 13, 16, 19, 26, 28)',
          subjectId: 'advanced_accounts',
          unitNumber: 5,
          concepts: [
            {
              id: 'as_10_ppe',
              name: 'AS 10 PPE Capitalization & Trial Run Netting',
              description: 'Import duty, installation, trial run costs capitalized; operating losses excluded',
              importance: 'High',
              icaiReference: 'AS 10 (Revised) PPE',
              questionIds: ['acc_q1_desc'],
            },
            {
              id: 'as_16_borrowing_costs',
              name: 'AS 16 Borrowing Costs & Active Development Suspension',
              description: 'Qualifying asset interest capitalization; suspension during extended strike period',
              importance: 'High',
              icaiReference: 'AS 16 Borrowing Costs',
              questionIds: ['acc_q3_desc_pyq'],
            },
          ],
        },
        {
          id: 'acc_ch6_liabilities_as',
          name: 'Adv Acc Ch 6: Liabilities Based AS (AS 15 Employee Benefits & AS 29 Provisions)',
          subjectId: 'advanced_accounts',
          unitNumber: 6,
          concepts: [
            {
              id: 'as_29_provisions_contingent_liabilities',
              name: 'AS 29 Provisions, Contingent Liabilities & Contingent Assets',
              description: 'Present obligation from past event, probable outflow (> 50%) vs possible outflow',
              importance: 'High',
              questionIds: ['acc_q_as29_1'],
            },
          ],
        },
        {
          id: 'acc_ch7_impacting_fs_as',
          name: 'Adv Acc Ch 7: Items Impacting FS Standards (AS 4, 5, 11, 22)',
          subjectId: 'advanced_accounts',
          unitNumber: 7,
          concepts: [
            {
              id: 'as_22_taxes_on_income_deferred_tax',
              name: 'AS 22 Taxes on Income - Deferred Tax Asset (DTA) & Liability (DTL)',
              description: 'Timing differences vs Permanent differences, virtual certainty test for unabsorbed depreciation',
              importance: 'High',
              questionIds: ['acc_q_as22_1'],
            },
          ],
        },
        {
          id: 'acc_ch8_revenue_as',
          name: 'Adv Acc Ch 8: Revenue Based AS (AS 7 Construction Contracts & AS 9 Revenue)',
          subjectId: 'advanced_accounts',
          unitNumber: 8,
          concepts: [
            {
              id: 'as_7_percentage_completion_as_9_sale',
              name: 'AS 7 Percentage of Completion Method & AS 9 Transfer of Property in Goods',
              description: 'Contract revenue & cost recognition, expected loss recognized immediately in full',
              importance: 'High',
              questionIds: ['acc_q_as7_1'],
            },
          ],
        },
        {
          id: 'acc_ch9_other_as',
          name: 'Adv Acc Ch 9: Other AS (AS 12 Government Grants & AS 14 Amalgamation)',
          subjectId: 'advanced_accounts',
          unitNumber: 9,
          concepts: [
            {
              id: 'as_12_government_grants_treatment',
              name: 'AS 12 Government Grants - Depreciable Assets vs Capital Subsidy',
              description: 'Deduction from asset cost vs Deferred income recognition over useful life',
              importance: 'High',
              questionIds: ['acc_q_as12_1'],
            },
          ],
        },
        {
          id: 'acc_ch10_consolidation_as',
          name: 'Adv Acc Ch 10: Consolidated Financial Statements (AS 21, 23, 27)',
          subjectId: 'advanced_accounts',
          unitNumber: 10,
          concepts: [
            {
              id: 'cost_of_control_goodwill',
              name: 'AS 21 Goodwill / Capital Reserve & Non-Controlling Interest (NCI)',
              description: 'Cost of control calculation on acquisition date, elimination of intra-group transactions',
              importance: 'High',
              icaiReference: 'AS 21 Consolidation',
              questionIds: ['acc_q7_desc_pyq'],
            },
          ],
        },

        // MODULE 3: COMPANY ACCOUNTS & SPECIAL TOPICS
        {
          id: 'acc_ch11_financial_statements_companies',
          name: 'Adv Acc Ch 11: Financial Statements of Companies & Cash Flow Statement',
          subjectId: 'advanced_accounts',
          unitNumber: 11,
          concepts: [
            {
              id: 'schedule_iii_balance_sheet_pnl',
              name: 'Schedule III Division I Format & Cash Flow Statement AS 3',
              description: 'Current vs Non-Current classification, Managerial Remuneration Sec 197 ceiling',
              importance: 'High',
              questionIds: ['acc_q_sch3_1'],
            },
          ],
        },
        {
          id: 'acc_ch12_buyback_securities',
          name: 'Adv Acc Ch 12: Buy Back of Securities',
          subjectId: 'advanced_accounts',
          unitNumber: 12,
          concepts: [
            {
              id: 'buyback_journal_entries_crr_creation',
              name: 'Buyback Accounting, Capital Redemption Reserve (CRR) & Debt-Equity Ratio',
              description: 'Transfer nominal value of shares bought back out of free reserves/security premium to CRR',
              importance: 'High',
              questionIds: ['acc_q_buyback_1'],
            },
          ],
        },
        {
          id: 'acc_ch13_amalgamation_companies',
          name: 'Adv Acc Ch 13: Amalgamation of Companies (AS 14)',
          subjectId: 'advanced_accounts',
          unitNumber: 13,
          concepts: [
            {
              id: 'amalgamation_purchase_method_pooling',
              name: 'Purchase Method vs Pooling of Interest Method Accounting Entries',
              description: 'Purchase consideration calculation (net assets / net payment method), discharge entries',
              importance: 'High',
              questionIds: ['acc_q_amalg_1'],
            },
          ],
        },
        {
          id: 'acc_ch14_internal_reconstruction',
          name: 'Adv Acc Ch 14: Accounting for Reconstruction of Companies',
          subjectId: 'advanced_accounts',
          unitNumber: 14,
          concepts: [
            {
              id: 'capital_reduction_account_entries',
              name: 'Capital Reduction / Reorganisation Account Entries & Balance Sheet',
              description: 'Writing off accumulated losses, goodwill, unrecorded liabilities using reduction scheme',
              importance: 'High',
              questionIds: ['acc_q_recon_1'],
            },
          ],
        },
        {
          id: 'acc_ch15_branch_accounting',
          name: 'Adv Acc Ch 15: Accounting for Branches Including Foreign Branches',
          subjectId: 'advanced_accounts',
          unitNumber: 15,
          concepts: [
            {
              id: 'branch_debtors_stock_method_foreign_as11',
              name: 'Stock & Debtors Method, Wholesale Branch & AS 11 Foreign Branch Translation',
              description: 'Loading adjustment on stock reserve, Integral vs Non-Integral foreign operations translation',
              importance: 'High',
              questionIds: ['acc_q_branch_1'],
            },
          ],
        },
      ],
    },
  ],
};
