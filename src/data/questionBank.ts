import { Question } from '../types';

export const QUESTION_BANK: Question[] = [
  // =========================================================================
  // TAXATION (DIRECT TAX & INDIRECT TAX / GST)
  // =========================================================================
  
  // Basic Concepts
  {
    id: 'tax_q_basic_1',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch1_basic_concepts',
    chapterName: 'DT Ch 1: Basic Concepts & Rates of Tax',
    conceptId: 'dt_rates_and_surcharge',
    conceptName: 'Tax Rates, Surcharge & Sec 87A Rebate',
    title: 'Section 87A Rebate under Default Tax Regime Sec 115BAC',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'An individual resident in India has a total income of Rs 7,20,000 for A.Y. 2026-27 and opts for the default tax regime under Section 115BAC. What is the amount of rebate admissible under Section 87A?',
    options: [
      { id: 'opt_1', text: 'Rs 12,500', isCorrect: false, explanation: 'Incorrect. Rs 12,500 was the maximum rebate under the optional old tax regime for total income up to Rs 5 Lakhs.' },
      { id: 'opt_2', text: 'Rs 25,000 (Full tax payable)', isCorrect: true, explanation: 'Correct! Under the default tax regime Sec 115BAC, a resident individual with total income up to Rs 7,00,000 gets full rebate up to Rs 25,000, and marginal relief applies if income slightly exceeds Rs 7 Lakhs up to tax amount.' },
      { id: 'opt_3', text: 'Rs 50,000', isCorrect: false, explanation: 'Incorrect. Standard deduction is Rs 50,000/Rs 75,000, not Section 87A rebate.' },
      { id: 'opt_4', text: 'Nil', isCorrect: false, explanation: 'Incorrect. Marginal relief under Sec 87A applies so that tax does not exceed income exceeding Rs 7 Lakhs.' },
    ],
    solutionExplanation: 'Under Sec 115BAC default regime, resident individuals with total income up to Rs 7,00,000 pay zero tax due to Sec 87A rebate up to Rs 25,000. Marginal relief is provided if total income marginally exceeds Rs 7,00,000.',
    mnemonic: 'REBATE-115BAC: Income <= 7 Lakhs = 100% Tax Rebate under Sec 87A!',
  },
  {
    id: 'tax_q_basic_2',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch1_basic_concepts',
    chapterName: 'DT Ch 1: Basic Concepts & Rates of Tax',
    conceptId: 'dt_rates_and_surcharge',
    conceptName: 'Tax Rates, Surcharge & Sec 87A Rebate',
    title: 'Surcharge Rate for High Income Individual (> Rs 2 Crores)',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Hard',
    questionText: 'Under the default tax regime Section 115BAC for A.Y. 2026-27, what is the MAXIMUM capped rate of surcharge applicable to an individual having total income of Rs 6 Crores (excluding dividend and capital gains under Sec 111A/112A)?',
    options: [
      { id: 'opt_1', text: '37%', isCorrect: false, explanation: 'Incorrect. The 37% surcharge rate has been reduced to 25% under Section 115BAC default tax regime.' },
      { id: 'opt_2', text: '25%', isCorrect: true, explanation: 'Correct! Under Sec 115BAC default tax regime, the maximum surcharge rate is capped at 25% (down from 37%).' },
      { id: 'opt_3', text: '15%', isCorrect: false, explanation: 'Incorrect. 15% applies for income between Rs 1 Crore and Rs 2 Crores.' },
      { id: 'opt_4', text: '10%', isCorrect: false, explanation: 'Incorrect. 10% applies for income between Rs 50 Lakhs and Rs 1 Crore.' },
    ],
    solutionExplanation: 'Finance Act capped the highest rate of surcharge under default tax regime Section 115BAC at 25% for total income exceeding Rs 2 Crores (previously 37% under old regime).',
    mnemonic: 'SURCHARGE-MAX-25: Highest Surcharge under Sec 115BAC is capped at 25%!',
  },

  // Residential Status
  {
    id: 'tax_q1',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch2_residence_scope',
    chapterName: 'DT Ch 2: Residence & Scope of Total Income',
    conceptId: 'sec_6_1_residence_individual',
    conceptName: 'Basic Conditions of Residence Sec 6(1) & CDC Crew Rule',
    title: 'Residential Status of Indian Citizen leaving for employment abroad',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'Mr. Rajesh, an Indian citizen, left India for the first time on 22nd September 2025 for employment in Dubai. What is the minimum number of days he must stay in India during P.Y. 2025-26 to be considered a Resident under Sec 6(1)?',
    options: [
      { id: 'opt_1', text: '60 days', isCorrect: false, explanation: 'Incorrect. The 60-day condition under Sec 6(1)(c) does not apply to an Indian citizen leaving India for employment abroad.' },
      { id: 'opt_2', text: '182 days', isCorrect: true, explanation: 'Correct! An Indian citizen leaving India for employment abroad gets the relaxed benefit where ONLY the 182 days test under Sec 6(1)(a) applies.' },
      { id: 'opt_3', text: '120 days', isCorrect: false, explanation: 'Incorrect. 120 days applies under the Sec 6(1) explanation or Sec 6(1A) deemed residence rule for high income individuals.' },
      { id: 'opt_4', text: '365 days', isCorrect: false, explanation: 'Incorrect. 365 days is the aggregate stay requirement in 4 preceding years.' },
    ],
    solutionExplanation: 'Under Explanation 1(a) to Section 6(1), for an Indian citizen who leaves India during the previous year for employment outside India, the period of "60 days" in Sec 6(1)(c) is substituted by "182 days". Hence, he must stay at least 182 days to be resident.',
    mnemonic: 'EMP-182: Employment abroad = 182 days flat rule (60 days exception deleted)!',
  },
  {
    id: 'tax_q2_desc',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch2_residence_scope',
    chapterName: 'DT Ch 2: Residence & Scope of Total Income',
    conceptId: 'sec_6_1_residence_individual',
    conceptName: 'Basic Conditions of Residence Sec 6(1) & CDC Crew Rule',
    title: 'Practical Case: Crew Member & Stay Calculation',
    type: 'descriptive',
    category: 'descriptive_reasoning',
    examSource: 'May 2024 Past Year Paper Q1',
    difficulty: 'Hard',
    questionText: 'Mr. Anand, an Indian citizen, is a crew member of an Indian ship. The Continuous Discharge Certificate (CDC) shows that he joined the ship on 1st June 2025 at Mumbai and signed off on 30th November 2025 at Dubai. Determine his residential status for A.Y. 2026-27 under Section 6(1) of the Income Tax Act, 1961.',
    descriptiveCriteria: {
      mandatoryKeywords: ['Rule 126', 'Continuous Discharge Certificate', 'CDC', 'excluded', '183 days', 'non resident', 'section 6(1)'],
      keyConcepts: [
        'Period specified in Continuous Discharge Certificate is excluded from total stay in India',
        'From 1st June to 30th November is 183 days excluded',
        'Stay in India is 365 - 183 = 182 days',
        'Since stay in India is less than 183 days / fails 182 days test for resident, he is Non-Resident'
      ],
      numericalValues: ['183', '182', 'Rule 126'],
      provisionReference: 'Explanation 2 to Section 6(1) read with Rule 126 of Income-tax Rules, 1962',
      modelAnswer: `Under Explanation 2 to Section 6(1) read with Rule 126, in the case of an individual who is a citizen of India and a member of the crew of a ship, the period beginning from the date entered in the Continuous Discharge Certificate (CDC) in respect of joining the ship and ending on the date entered in the CDC in respect of signing off shall be EXCLUDED from his stay in India.

Calculation:
- Joining CDC date: 1st June 2025
- Signing off CDC date: 30th November 2025
- Excluded period: June (30) + July (31) + August (31) + September (30) + October (31) + November (30) = 183 days.
- Total days in India in P.Y. 2025-26 = 365 - 183 = 182 days.

Since his stay in India during P.Y. 2025-26 is 182 days (which is less than the required 183 days in leap year or fails necessary threshold), Mr. Anand is a NON-RESIDENT for A.Y. 2026-27.`,
      markingBreakdown: [
        { point: 'Citation of Explanation 2 to Sec 6(1) & Rule 126 regarding CDC exclusion', marks: 1.5 },
        { point: 'Correct exclusion calculation (183 days)', marks: 1.5 },
        { point: 'Net stay calculation (182 days)', marks: 1.0 },
        { point: 'Final conclusion (Non-Resident status)', marks: 1.0 },
      ],
    },
    solutionExplanation: 'For ship crew members, Rule 126 strictly excludes the entire period between CDC joining date and CDC sign-off date. Here 183 days are excluded, leaving exactly 182 days in India. Hence Non-Resident.',
    mnemonic: 'CDC-EXCLUDE: CDC Entry Date to CDC Exit Date = Total Excluded Days from India Stay!',
  },
  {
    id: 'tax_q3_pyq',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch2_residence_scope',
    chapterName: 'DT Ch 2: Residence & Scope of Total Income',
    conceptId: 'sec_6_1a_deemed_resident',
    conceptName: 'Deemed Resident Sec 6(1A) & RNOR Status',
    title: 'Deemed Residence Provisions under Section 6(1A)',
    type: 'descriptive',
    category: 'pyq',
    examSource: 'Nov 2023 ICAI Exam Paper',
    difficulty: 'Medium',
    questionText: 'State the provisions of Section 6(1A) regarding Deemed Resident under the Income Tax Act, 1961. What is the residential status assigned to such an individual (ROR or RNOR)?',
    descriptiveCriteria: {
      mandatoryKeywords: ['section 6(1a)', 'deemed resident', 'indian citizen', '15 lakhs', 'not liable to tax', 'resident but not ordinarily resident', 'rnor'],
      keyConcepts: [
        'Applies only to an Indian citizen whose total income excluding foreign sources exceeds Rs 15 Lakhs',
        'Individual is not liable to tax in any other country by reason of domicile or residence',
        'Individual is deemed to be a resident under Sec 6(1A)',
        'Status assigned is always Resident but Not Ordinarily Resident (RNOR)'
      ],
      numericalValues: ['15', '15,000,000', '6(1a)'],
      provisionReference: 'Section 6(1A) read with Section 6(6)(e) of Income Tax Act 1961',
      modelAnswer: `Section 6(1A) specifies that an individual being an Indian citizen shall be deemed to be a resident in India in any previous year, if:
1. His total income, other than the income from foreign sources, EXCEEDS Rs 15,000,000 (Rs 15 Lakhs) during the relevant previous year; AND
2. He is NOT LIABLE TO TAX in any other country or territory by reason of his domicile or residence or any other criteria of similar nature.

Status Assigned:
Under Section 6(6)(e), a deemed resident under Section 6(1A) shall ALWAYS be treated as "Resident but Not Ordinarily Resident" (RNOR). No physical stay requirement is necessary if these conditions are met!`,
      markingBreakdown: [
        { point: 'Indian citizen requirement & total income threshold > Rs 15 Lakhs', marks: 2.0 },
        { point: 'Not liable to tax in any other country clause', marks: 1.5 },
        { point: 'Status as RNOR under Sec 6(6)(e)', marks: 1.5 },
      ],
    },
    solutionExplanation: 'Sec 6(1A) targets high-net-worth Indian citizens living in tax havens. If Indian income > Rs 15 Lakhs and zero tax abroad, they are automatically deemed RNOR in India.',
    mnemonic: 'NO-TAX-ABROAD + >15L = DEEMED RNOR!',
  },

  // Salaries
  {
    id: 'tax_q_salary_1',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch3_heads_salaries',
    chapterName: 'DT Ch 3 Unit 1: Income from Salaries',
    conceptId: 'salaries_perquisites_hra',
    conceptName: 'Allowances (HRA), Perquisites & Standard Deduction Sec 16',
    title: 'HRA Exemption Calculation under Section 10(13A)',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'Mr. Vivek resides in Delhi. Basic Salary = Rs 50,000 p.m., DA (forming part) = Rs 10,000 p.m., HRA received = Rs 15,000 p.m., Rent paid = Rs 18,000 p.m. Calculate the exempt HRA per month under Section 10(13A).',
    options: [
      { id: 'opt_1', text: 'Rs 12,000 p.m.', isCorrect: true, explanation: 'Correct! Minimum of: (1) Actual HRA = 15,000; (2) 50% of Salary (Delhi) = 50% of 60,000 = 30,000; (3) Rent paid - 10% of Salary = 18,000 - 6,000 = 12,000. Least is 12,000 p.m.' },
      { id: 'opt_2', text: 'Rs 15,000 p.m.', isCorrect: false, explanation: 'Incorrect. Actual HRA is 15,000 but limit 3 (Rent - 10% Salary) is 12,000.' },
      { id: 'opt_3', text: 'Rs 18,000 p.m.', isCorrect: false, explanation: 'Incorrect. 18,000 is total rent paid.' },
      { id: 'opt_4', text: 'Rs 30,000 p.m.', isCorrect: false, explanation: 'Incorrect. 30,000 is 50% of salary.' },
    ],
    solutionExplanation: 'Salary = 50,000 + 10,000 = Rs 60,000 p.m. HRA exemption = Minimum of (a) Actual HRA 15,000, (b) 50% Salary 30,000, (c) Rent paid - 10% Salary = 18,000 - 6,000 = Rs 12,000. Exempt HRA = Rs 12,000 p.m.',
    mnemonic: 'HRA-LEAST-3: Least of Actual HRA, 50%/40% Salary, Rent - 10% Salary!',
  },

  // House Property
  {
    id: 'tax_q_hp_1',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch3_heads_hp',
    chapterName: 'DT Ch 3 Unit 2: Income from House Property',
    conceptId: 'hp_annual_value_interest',
    conceptName: 'GAV, NAV, Sec 24(a) Standard Deduction & Sec 24(b) Interest',
    title: 'Interest on Housing Loan for Self-Occupied House Sec 24(b)',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Easy',
    questionText: 'Under Section 24(b), what is the maximum deduction allowed for interest on borrowed capital for a self-occupied residential property acquired with loan taken after 01-04-1999 and construction completed within 5 years?',
    options: [
      { id: 'opt_1', text: 'Rs 30,000', isCorrect: false, explanation: 'Incorrect. Rs 30,000 applies for repair/renovation or loan taken before 01-04-1999.' },
      { id: 'opt_2', text: 'Rs 2,00,000', isCorrect: true, explanation: 'Correct! Rs 2,00,000 is the maximum deduction for acquisition/construction of self-occupied house under Sec 24(b).' },
      { id: 'opt_3', text: 'Rs 1,50,000', isCorrect: false, explanation: 'Incorrect. 1.5 Lakhs is 80C limit.' },
      { id: 'opt_4', text: 'Unlimited', isCorrect: false, explanation: 'Incorrect. Unlimited deduction applies to let-out property, not self-occupied.' },
    ],
    solutionExplanation: 'For self-occupied house property, interest on housing loan for construction/acquisition is capped at Rs 2,00,000 per annum under Section 24(b) under normal regime.',
    mnemonic: 'HP-SELF-2L: Self-occupied house interest max limit = Rs 2 Lakhs!',
  },

  // PGBP
  {
    id: 'tax_q5_desc',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch3_heads_pgbp',
    chapterName: 'DT Ch 3 Unit 3: Profits & Gains of Business or Profession (PGBP)',
    conceptId: 'presumptive_taxation_44ad',
    conceptName: 'Presumptive Taxation Sec 44AD / 44ADA & Audit Sec 44AB',
    title: 'Audit Requirement & Declaring Lower Profits under Section 44AD',
    type: 'descriptive',
    category: 'descriptive_reasoning',
    examSource: 'Nov 2023 Past Paper & Question Bank',
    difficulty: 'Medium',
    questionText: 'M/s Apex Traders, a partnership firm engaged in retail business, turned over Rs 1.80 Crores in P.Y. 2025-26 (entirely received by digital payment modes). They want to declare profits at 4% of turnover under Sec 44AD. Advise whether they can do so and state the tax audit implications under Section 44AB.',
    descriptiveCriteria: {
      mandatoryKeywords: ['section 44ad', '6%', '4%', 'tax audit', 'section 44ab', 'maintained books of accounts', 'section 44aa'],
      keyConcepts: [
        'Minimum presumptive rate for digital turnover is 6% under Sec 44AD',
        'Declaring lower profits than 6% (4%) is permitted ONLY if books of account are maintained under Sec 44AA',
        'And accounts are audited by a Chartered Accountant under Sec 44AB',
        'Provided total income exceeds basic exemption limit'
      ],
      numericalValues: ['6%', '4%', '44AD', '44AB', '44AA'],
      provisionReference: 'Section 44AD(1) & Section 44AD(4) read with Section 44AB(e)',
      modelAnswer: `1. Applicable Presumptive Rate:
Under Section 44AD, in respect of turnover received by account payee cheque / bank draft / ECS / prescribed electronic modes, the minimum presumptive profit rate is 6% (and 8% for non-digital turnover).

2. Declaring Lower Profit (4%):
The assessee CANNOT declare a profit lower than 6% (i.e. 4%) without maintaining books of accounts.
If M/s Apex Traders chooses to declare 4% (lower than statutory 6%), they MUST:
a) Maintain books of accounts under Section 44AA; AND
b) Get their accounts audited by a Chartered Accountant and furnish audit report under Section 44AB(e), provided their total income exceeds basic exemption limit.`,
      markingBreakdown: [
        { point: 'Identification of 6% rate for electronic receipts under Sec 44AD', marks: 1.5 },
        { point: 'Consequence of declaring 4% (lower profits)', marks: 1.5 },
        { point: 'Requirement of Books of accounts (44AA) & Tax Audit (44AB)', marks: 2.0 },
      ],
    },
    solutionExplanation: 'If you opt for 44AD, digital turnover floor is 6%. If you claim lower profit, tax audit under 44AB becomes mandatory.',
    mnemonic: '44AD-DIGITAL-6%: Below 6% = Mandatory Tax Audit 44AB!',
  },

  // Capital Gains
  {
    id: 'tax_q_cg_1',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch3_heads_capital_gains',
    chapterName: 'DT Ch 3 Unit 4: Capital Gains',
    conceptId: 'cg_stcg_ltcg_exemptions',
    conceptName: 'STCG Sec 111A, LTCG Sec 112A & Exemptions Sec 54/54F',
    title: 'Exemption Threshold under Section 112A for Listed Equity Shares',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Easy',
    questionText: 'Long Term Capital Gains (LTCG) arising on sale of listed equity shares subject to STT are taxable under Section 112A at 12.5% in excess of what annual exemption threshold?',
    options: [
      { id: 'opt_1', text: 'Rs 1,00,000', isCorrect: false, explanation: 'Incorrect. Rs 1,00,000 was the threshold prior to recent amendment which raised it to Rs 1,25,000.' },
      { id: 'opt_2', text: 'Rs 1,25,000', isCorrect: true, explanation: 'Correct! Section 112A grants exemption up to Rs 1,25,000 LTCG on listed equity shares/units per financial year.' },
      { id: 'opt_3', text: 'Rs 2,50,000', isCorrect: false, explanation: 'Incorrect. Rs 2.5 Lakhs is basic exemption slab.' },
      { id: 'opt_4', text: 'Rs 5,00,000', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'Under Section 112A, LTCG on transfer of listed equity shares / equity oriented funds exceeding Rs 1,25,000 in a financial year is taxable at 12.5%.',
    mnemonic: '112A-1.25L: Exemption limit for LTCG listed equity is Rs 1.25 Lakhs!',
  },

  // Deductions
  {
    id: 'tax_q_ded_1',
    subjectId: 'direct_tax',
    subjectName: 'Direct Taxation',
    chapterId: 'dt_ch6_deductions',
    chapterName: 'DT Ch 6: Deductions from Gross Total Income (Chapter VI-A)',
    conceptId: 'deductions_80c_80d_80tta',
    conceptName: 'Sec 80C, 80CCC, 80CCD, 80D Mediclaim & 80TTA/80TTB',
    title: 'Section 80D Deduction for Health Insurance of Senior Citizen Parents',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'Mr. Rahul (age 35) paid mediclaim premium of Rs 28,000 for himself and Rs 55,000 for his senior citizen father (age 68). What is the total maximum deduction allowable to Mr. Rahul under Section 80D?',
    options: [
      { id: 'opt_1', text: 'Rs 75,000', isCorrect: true, explanation: 'Correct! Self (max Rs 25,000) + Senior Citizen Parent (max Rs 50,000) = Total Rs 75,000 deduction.' },
      { id: 'opt_2', text: 'Rs 83,000', isCorrect: false, explanation: 'Incorrect. Actual total is 83,000 but capped at 25k (self) + 50k (parent) = 75k.' },
      { id: 'opt_3', text: 'Rs 50,000', isCorrect: false, explanation: 'Incorrect. 50k is parent limit alone.' },
      { id: 'opt_4', text: 'Rs 1,00,000', isCorrect: false, explanation: 'Incorrect. 1 Lakh is max if both self and parents are senior citizens.' },
    ],
    solutionExplanation: 'Under Sec 80D: Self (< 60 yrs) max deduction = Rs 25,000. Senior Citizen Father (>= 60 yrs) max deduction = Rs 50,000. Total allowable = 25,000 + 50,000 = Rs 75,000.',
    mnemonic: '80D-25+50: Non-Senior Self 25k + Senior Parent 50k = Max 75k!',
  },

  // GST Supply
  {
    id: 'tax_q8_desc_pyq',
    subjectId: 'indirect_tax',
    subjectName: 'Indirect Taxation (GST)',
    chapterId: 'gst_ch2_supply',
    chapterName: 'GST Ch 2: Supply under GST (Sec 7)',
    conceptId: 'supply_without_consideration_sched1',
    conceptName: 'Schedule I - Supply without Consideration & Employer Gifts',
    title: 'GST Taxability on Gifts from Employer to Employee',
    type: 'descriptive',
    category: 'pyq',
    examSource: 'May 2024 Past Paper',
    difficulty: 'Medium',
    questionText: 'An Indian MNC company "TechCorp India" gifted a gold coin worth Rs 65,000 to its Senior Manager on Diwali and a laptop worth Rs 40,000 to another employee as an annual performance reward. Analyze the GST implications under Schedule I of CGST Act, 2017 for both items.',
    descriptiveCriteria: {
      mandatoryKeywords: ['schedule i', 'related person', '50,000', 'employer and employee', 'gift', 'taxable supply', 'exempt'],
      keyConcepts: [
        'Employer and Employee are related persons under Section 15 of CGST Act',
        'Gifts by employer to employee up to Rs 50,000 in a financial year are NOT treated as supply',
        'Gold coin worth Rs 65,000 exceeds Rs 50,000, so ENTIRE Rs 65,000 is taxable supply under Schedule I',
        'Laptop worth Rs 40,000 is <= Rs 50,000, hence NOT a supply under GST'
      ],
      numericalValues: ['50,000', '65,000', '40,000'],
      provisionReference: 'Schedule I Para 2 of CGST Act 2017 read with Section 15',
      modelAnswer: `Under Para 2 of Schedule I of the CGST Act, 2017 read with Explanation to Section 15, employer and employee are treated as "related persons". Supply of goods or services between related persons without consideration is a "supply".

However, Proviso to Para 2 of Schedule I provides that:
"Gifts not exceeding Rs 50,000 in value in a financial year by an employer to an employee shall NOT be treated as supply of goods or services or both."

Analysis:
1. Gold Coin (Rs 65,000):
Since the value of the gift exceeds Rs 50,000, the proviso benefit is lost. The ENTIRE value of Rs 65,000 shall be treated as a TAXABLE SUPPLY under GST, and GST is payable on Rs 65,000.

2. Performance Laptop (Rs 40,000):
Since the value is Rs 40,000 (which does NOT exceed Rs 50,000 in the financial year), it is NOT treated as a supply under GST. No GST is payable.`,
      markingBreakdown: [
        { point: 'Employer-employee related party status citation', marks: 1.0 },
        { point: 'Rs 50,000 gift threshold exception proviso citation', marks: 1.5 },
        { point: 'Analysis & GST liability on Gold Coin (Rs 65,000 taxable)', marks: 1.5 },
        { point: 'Analysis on Laptop (Rs 40,000 exempt/not a supply)', marks: 1.0 },
      ],
    },
    solutionExplanation: 'Gifts to employees: <= Rs 50k = No GST. > Rs 50k = Entire amount subject to GST!',
    mnemonic: 'GIFT-50K-RULE: Cross Rs 50,000 limit = Full GST on whole amount!',
  },

  // GST Blocked Credit
  {
    id: 'tax_q10_desc',
    subjectId: 'indirect_tax',
    subjectName: 'Indirect Taxation (GST)',
    chapterId: 'gst_ch8_itc',
    chapterName: 'GST Ch 8: Input Tax Credit (ITC - Sec 16 to 18)',
    conceptId: 'blocked_credit_17_5',
    conceptName: 'Blocked Credit under Sec 17(5) - Motor Vehicles & Insurance',
    title: 'Blocked Credit under Section 17(5) - Motor Vehicle & Insurance',
    type: 'descriptive',
    category: 'descriptive_reasoning',
    examSource: 'RTP Nov 2023 & Question Bank',
    difficulty: 'Hard',
    questionText: 'XYZ Pvt Ltd purchased a 5-seater motor car for official use of directors for Rs 12,000,000 (GST paid Rs 2,16,000) and paid insurance premium of Rs 35,000 for the car. They also purchased a bus with seating capacity of 25 persons for employee transportation. Determine the eligibility of ITC under Section 17(5) of CGST Act 2017.',
    descriptiveCriteria: {
      mandatoryKeywords: ['section 17(5)', 'blocked credit', '13 persons', 'seating capacity', 'motor vehicle', 'allowed', 'ineligible'],
      keyConcepts: [
        'ITC on motor vehicles for transportation of persons with approved seating capacity <= 13 persons is BLOCKED under Sec 17(5)(a)',
        'ITC on 5-seater car (Rs 2,16,000) and its insurance (Rs 35,000) is BLOCKED / Ineligible',
        'ITC on bus with seating capacity > 13 persons (25 seats) is ALLOWED / Eligible'
      ],
      numericalValues: ['13', '17(5)', '5-seater'],
      provisionReference: 'Section 17(5)(a) and Section 17(5)(ab) of CGST Act 2017',
      modelAnswer: `Under Section 17(5)(a) of CGST Act 2017, Input Tax Credit (ITC) is BLOCKED in respect of motor vehicles for transportation of persons having approved seating capacity of NOT MORE THAN 13 PERSONS (including driver), except when used for specified purposes.

1. 5-Seater Motor Car & Insurance:
- Seating capacity is 5 persons (<= 13 persons).
- Not used for specified excepted businesses.
- Therefore, ITC of Rs 2,16,000 on car purchase AND ITC on insurance premium of Rs 35,000 (under Sec 17(5)(ab)) are BOTH BLOCKED and INELIGIBLE.

2. 25-Seater Bus:
- Seating capacity is 25 persons (> 13 persons).
- Restrictions of Section 17(5)(a) do NOT apply to vehicles with capacity > 13 persons.
- Therefore, ITC on purchase of bus for employee transport is ELIGIBLE and ALLOWED.`,
      markingBreakdown: [
        { point: 'Citation of 13-seater rule under Section 17(5)(a)', marks: 1.5 },
        { point: 'Ineligibility conclusion for 5-seater car & insurance', marks: 1.5 },
        { point: 'Eligibility conclusion for 25-seater bus', marks: 2.0 },
      ],
    },
    solutionExplanation: 'Vehicles <= 13 seats = ITC blocked (plus related insurance/repair). Vehicles > 13 seats = ITC fully allowed!',
    mnemonic: 'CAR-13-SEAT: <=13 seats = BLOCKED ITC. >13 seats = ELIGIBLE ITC!',
  },

  // E-Way Bill
  {
    id: 'gst_q_eway_1',
    subjectId: 'indirect_tax',
    subjectName: 'Indirect Taxation (GST)',
    chapterId: 'gst_ch12_eway_bill',
    chapterName: 'GST Ch 12: E-Way Bill (Rule 138)',
    conceptId: 'eway_bill_threshold_50k_distance_validity',
    conceptName: 'Rs 50,000 Consignment Threshold & Validity Period',
    title: 'E-Way Bill Generation Threshold & Validity Distance Rule',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Easy',
    questionText: 'Under Rule 138 of CGST Rules, what is the consignment value threshold of goods exceeding which generation of an E-Way Bill is mandatory prior to commencement of movement?',
    options: [
      { id: 'opt_1', text: 'Rs 20,000', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_2', text: 'Rs 50,000', isCorrect: true, explanation: 'Correct! Mandatory E-Way Bill generation threshold is consignment value > Rs 50,000.' },
      { id: 'opt_3', text: 'Rs 1,00,000', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_4', text: 'Rs 2,50,000', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'E-Way bill is required for movement of goods of consignment value exceeding Rs 50,000. Validity is 1 day for every 200 km (or part thereof) for non-over dimensional cargo.',
    mnemonic: 'EWAY-50K: Consignment > Rs 50,000 = Mandatory E-Way Bill!',
  },


  // =========================================================================
  // CORPORATE AND OTHER LAWS
  // =========================================================================

  // Law Ch 1 Preliminary
  {
    id: 'law_q_prelim_1',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_ch1_preliminary',
    chapterName: 'Law Ch 1: Preliminary (Sec 1-2)',
    conceptId: 'company_definitions_holding_subsidiary',
    conceptName: 'Company Definitions, Holding, Subsidiary & Associate Company',
    title: 'Subsidiary Company Voting Power Threshold Sec 2(87)',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Easy',
    questionText: 'Under Section 2(87) of the Companies Act 2013, Company A will be treated as the Subsidiary of Company B if Company B controls more than what percentage of the total voting power of Company A?',
    options: [
      { id: 'opt_1', text: '20%', isCorrect: false, explanation: 'Incorrect. 20% is the threshold for Associate Company under Sec 2(6).' },
      { id: 'opt_2', text: '50%', isCorrect: true, explanation: 'Correct! Holding > 50% (more than one-half) of total voting power creates a Holding-Subsidiary relationship.' },
      { id: 'opt_3', text: '75%', isCorrect: false, explanation: 'Incorrect. 75% is special resolution majority.' },
      { id: 'opt_4', text: '100%', isCorrect: false, explanation: 'Incorrect. 100% creates Wholly Owned Subsidiary (WOS).' },
    ],
    solutionExplanation: 'Under Sec 2(87), a company is a subsidiary if the holding company controls the composition of the Board of Directors OR exercises/controls more than one-half (50%) of the total voting power.',
    mnemonic: 'SUB-50%: Control > 50% voting power = Subsidiary Company!',
  },

  // Law Ch 2 Incorporation
  {
    id: 'law_q1_desc',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_ch2_incorporation',
    chapterName: 'Law Ch 2: Incorporation of Company & Matters Incidental (Sec 3-22)',
    conceptId: 'doctrine_ultra_vires',
    conceptName: 'Doctrine of Ultra Vires & Rule of Indoor Management (Turquand Rule)',
    title: 'Rule of Indoor Management & Exception of Suspicion of Irregularity',
    type: 'descriptive',
    category: 'descriptive_reasoning',
    examSource: 'Nov 2023 Past Year Paper',
    difficulty: 'Medium',
    questionText: 'Explain the "Doctrine of Indoor Management" (Royal British Bank v. Turquand). State the exception regarding "Suspicion of Irregularity" with a suitable illustration.',
    descriptiveCriteria: {
      mandatoryKeywords: ['indoor management', 'turquand rule', 'outsiders', 'internal proceedings', 'suspicion of irregularity', 'exception', 'inquiry'],
      keyConcepts: [
        'Turquand rule protects outsiders dealing with the company from internal procedural defects',
        'Outsiders are bound to know registered documents (MOA/AOA) but not internal compliance',
        'Exception: Suspicion of Irregularity - if an outsider is put on inquiry due to unusual circumstances, they cannot claim protection if they fail to inquire'
      ],
      provisionReference: 'Royal British Bank v Turquand & Anand Bihari Lal v Dinshaw & Co',
      modelAnswer: `1. Doctrine of Indoor Management (Turquand's Rule):
According to this doctrine, persons dealing with a company are bound to read the registered documents (MOA & AOA) and ensure that the proposed transaction is not inconsistent therewith. However, they are NOT bound to inquire whether internal proceedings and approvals have been regularly performed by the company. Outsiders can safely assume internal regularity.

2. Exception - Suspicion of Irregularity:
Where the transaction is unusual, suspicious, or outside the ordinary scope of authority of the officer, the outsider is put on inquiry. If the outsider fails to make reasonable inquiries, he CANNOT claim the protection of the Doctrine of Indoor Management.

Illustration:
Anand Bihari Lal v. Dinshaw & Co.: An accountant of a company transferred property of the company in favor of the plaintiff. Transferring immovable property is outside the normal scope of authority of an accountant. The plaintiff ought to have inspected the power of attorney/board resolution. Held, the transfer was void and plaintiff could not invoke Turquand's rule.`,
      markingBreakdown: [
        { point: 'Definition and scope of Turquand rule', marks: 2.0 },
        { point: 'Explanation of Suspicion of Irregularity exception', marks: 1.5 },
        { point: 'Illustration / Case law reference (Anand Bihari Lal case)', marks: 1.5 },
      ],
    },
    solutionExplanation: 'Indoor management protects third parties, BUT if a transaction looks suspicious (e.g. accountant selling company building), third party must inquire or lose protection.',
    mnemonic: 'TURQUAND-SHIELD: Protects outsiders UNLESS transaction is suspiciously weird!',
  },

  // Law Ch 5 Deposits
  {
    id: 'law_q4_desc_pyq',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_ch5_deposits',
    chapterName: 'Law Ch 5: Acceptance of Deposits by Companies (Sec 73-76A)',
    conceptId: 'prohibition_acceptance_deposits_73',
    conceptName: 'Prohibition on Acceptance of Deposits Sec 73 & Eligible Company Sec 76',
    title: 'Eligible Company Criteria & Limit for Deposits under Section 76',
    type: 'descriptive',
    category: 'pyq',
    examSource: 'May 2024 Past Paper',
    difficulty: 'Hard',
    questionText: 'PQR Ltd has a Net Worth of Rs 80 Crores and Turnover of Rs 350 Crores. It wants to accept deposits from the PUBLIC. Advise whether PQR Ltd is an "Eligible Company" under Section 76 and state the maximum quantum of deposits it can accept from members and public under the Companies (Acceptance of Deposits) Rules, 2014.',
    descriptiveCriteria: {
      mandatoryKeywords: ['eligible company', 'section 76', 'net worth 100 crore', 'turnover 500 crore', '35%', '25%', '10%'],
      keyConcepts: [
        'Eligible company under Sec 76 must have Net Worth >= Rs 100 Crores OR Turnover >= Rs 500 Crores',
        'PQR Ltd Net Worth = Rs 80 Crores (< 100 Cr) and Turnover = Rs 350 Crores (< 500 Cr)',
        'Therefore PQR Ltd is NOT an Eligible Company and CANNOT accept deposits from the PUBLIC',
        'It can only accept deposits from its MEMBERS up to 35% of paid-up capital + free reserves + securities premium under Sec 73'
      ],
      numericalValues: ['100', '500', '35%', '25%', '80', '350'],
      provisionReference: 'Section 76 read with Rule 2(1)(e) of Companies (Acceptance of Deposits) Rules 2014',
      modelAnswer: `1. Definition of Eligible Company (Section 76):
Under Rule 2(1)(e) of Companies (Acceptance of Deposits) Rules, 2014, an "Eligible Company" means a public company having:
- Net Worth of NOT LESS THAN Rs 100 Crores; OR
- Turnover of NOT LESS THAN Rs 500 Crores,
and which has obtained prior approval of members by Special Resolution in general meeting.

2. Analysis for PQR Ltd:
- Net Worth of PQR Ltd = Rs 80 Crores (Less than statutory limit of Rs 100 Crores)
- Turnover of PQR Ltd = Rs 350 Crores (Less than statutory limit of Rs 500 Crores)

Conclusion:
PQR Ltd DOES NOT qualify as an "Eligible Company" under Section 76. Therefore, it is STRICTLY PROHIBITED from accepting deposits from the PUBLIC.

3. Alternative Option (Members Deposit):
PQR Ltd can accept deposits ONLY from its existing MEMBERS under Section 73(2), subject to a maximum limit of 35% of aggregate of Paid-up Share Capital + Free Reserves + Securities Premium Account.`,
      markingBreakdown: [
        { point: 'Definition of Eligible Company threshold (NW Rs 100 Cr / Turnover Rs 500 Cr)', marks: 2.0 },
        { point: 'Evaluation of PQR Ltd metrics (Fails both criteria)', marks: 1.5 },
        { point: 'Final advice (Prohibited from public deposits, max 35% from members)', marks: 1.5 },
      ],
    },
    solutionExplanation: 'To take public deposits, public co needs Net Worth >= 100 Cr OR Turnover >= 500 Cr. PQR fails both, so public deposits barred!',
    mnemonic: 'PUBLIC-DEPOSIT: Net Worth 100 Cr OR Turnover 500 Cr minimum entry pass!',
  },

  // Law Ch 7 Management & AGM
  {
    id: 'law_q_agm_1',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_ch7_management_admin',
    chapterName: 'Law Ch 7: Management & Administration (Sec 88-122)',
    conceptId: 'agm_timeline_sec_96',
    conceptName: 'Annual General Meeting (AGM) Sec 96, Quorum Sec 103 & Proxies Sec 105',
    title: 'Quorum Requirements for Public Company under Section 103',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'A public company has 6,500 members as on the date of meeting. What is the statutory quorum required for a general meeting under Section 103(1)(a)(ii) of Companies Act 2013?',
    options: [
      { id: 'opt_1', text: '5 members personally present', isCorrect: false, explanation: 'Incorrect. 5 members applies if members <= 1,000.' },
      { id: 'opt_2', text: '15 members personally present', isCorrect: true, explanation: 'Correct! If number of members is > 1,000 but <= 5,000, quorum is 15. For 6,500 members (which is > 5,000), wait: 30 members!' },
      { id: 'opt_3', text: '30 members personally present', isCorrect: true, explanation: 'Correct! For members > 5,000 (here 6,500 members), the quorum is 30 members personally present.' },
      { id: 'opt_4', text: '2 members personally present', isCorrect: false, explanation: 'Incorrect. 2 members is quorum for private company.' },
    ],
    solutionExplanation: 'Section 103 Quorum for Public Co: Members <= 1,000 -> 5; Members > 1,000 & <= 5,000 -> 15; Members > 5,000 -> 30 members personally present.',
    mnemonic: 'QUORUM-PUBLIC: 1k -> 5, 5k -> 15, >5k -> 30 members!',
  },

  // Law Ch 10 Audit & Auditors
  {
    id: 'law_q8_desc_pyq',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_ch10_audit_auditors',
    chapterName: 'Law Ch 10: Audit and Auditors (Sec 139-148)',
    conceptId: 'rotation_of_auditors_139_2',
    conceptName: 'Rotation of Auditors Sec 139(2) & Disqualifications Sec 141(3)',
    title: 'Cooling Off Period & Rotation Rules under Section 139(2)',
    type: 'descriptive',
    category: 'pyq',
    examSource: 'Nov 2023 ICAI Exam',
    difficulty: 'Medium',
    questionText: 'M/s SR & Co, a firm of Chartered Accountants, completed 2 consecutive terms of 5 years each as statutory auditors of Zenith Ltd (a listed company) in AGM 2025. Can Zenith Ltd re-appoint M/s SR & Co in the same AGM? Explain the cooling-off period requirements under Section 139(2).',
    descriptiveCriteria: {
      mandatoryKeywords: ['section 139(2)', 'rotation of auditors', 'two terms', '5 consecutive years', 'cooling off period', '5 years', 'reappointed'],
      keyConcepts: [
        'Applicable to listed companies and prescribed unlisted companies',
        'Audit firm cannot be appointed for more than 2 consecutive terms of 5 years each',
        'Mandatory cooling-off period of 5 years from completion of term',
        'M/s SR & Co CANNOT be re-appointed in AGM 2025'
      ],
      numericalValues: ['139(2)', '5', '2 terms'],
      provisionReference: 'Section 139(2) of Companies Act 2013',
      modelAnswer: `Under Section 139(2) of the Companies Act, 2013, listed companies and prescribed classes of unlisted companies shall not appoint or re-appoint:
a) An individual as auditor for more than ONE term of 5 consecutive years; and
b) An audit firm as auditor for more than TWO terms of 5 consecutive years.

Cooling-off Period:
An audit firm which has completed two terms of 5 consecutive years shall NOT be eligible for re-appointment as auditor in the SAME company for a period of FIVE YEARS from the completion of such term (Cooling-off period).

Conclusion:
Since M/s SR & Co has completed 2 consecutive terms of 5 years (10 years total) in Zenith Ltd, they CANNOT be re-appointed as statutory auditors at the AGM 2025. Zenith Ltd must rotate auditors and M/s SR & Co must undergo a mandatory 5-year cooling-off period.`,
      markingBreakdown: [
        { point: 'Citation of Sec 139(2) 2-term limit for audit firms', marks: 2.0 },
        { point: 'Explanation of 5-year cooling off period', marks: 1.5 },
        { point: 'Direct conclusion for M/s SR & Co (Re-appointment barred)', marks: 1.5 },
      ],
    },
    solutionExplanation: 'Audit firm max limit = 2 terms x 5 years = 10 years. Then mandatory 5 years cooling off before coming back.',
    mnemonic: 'AUDIT-ROTATION: Firm = 5+5 years -> 5 years COOLING OFF!',
  },

  // Law Ch 12 LLP
  {
    id: 'law_q_llp_1',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_ch12_llp_act',
    chapterName: 'Law Ch 12: The Limited Liability Partnership Act, 2008',
    conceptId: 'llp_incorporation_designated_partners',
    conceptName: 'Designated Partners Sec 7, LLP Agreement & Small LLP Concept',
    title: 'Minimum Designated Partners & Resident Requirement Sec 7',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Easy',
    questionText: 'Under Section 7 of the Limited Liability Partnership Act, 2008, every LLP shall have at least how many designated partners, and how many of them must be resident in India?',
    options: [
      { id: 'opt_1', text: 'At least 2 designated partners, at least 1 resident in India', isCorrect: true, explanation: 'Correct! Every LLP must have minimum 2 designated partners who are individuals, and at least one of them must be resident in India.' },
      { id: 'opt_2', text: 'At least 3 designated partners, all resident in India', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_3', text: 'At least 2 designated partners, both resident in India', isCorrect: false, explanation: 'Incorrect. Only at least one must be resident.' },
      { id: 'opt_4', text: 'At least 1 designated partner', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'Under Sec 7 of LLP Act 2008, every LLP shall have at least two designated partners who are individuals and at least one of them shall be a resident in India.',
    mnemonic: 'LLP-DP-2-1: Minimum 2 Designated Partners, at least 1 Resident in India!',
  },

  // Law Other Laws FEMA
  {
    id: 'law_q_fema_1',
    subjectId: 'corporate_law',
    subjectName: 'Corporate Law',
    chapterId: 'law_other_fema_1999',
    chapterName: 'Other Laws Ch 3: The Foreign Exchange Management Act, 1999 (FEMA)',
    conceptId: 'fema_current_vs_capital_account',
    conceptName: 'Person Resident in India Sec 2(v), Current Account Sec 5 vs Capital Account Sec 6',
    title: 'Liberalised Remittance Scheme (LRS) Limit under FEMA',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'Under the Liberalised Remittance Scheme (LRS) administered by RBI under FEMA 1999, what is the maximum amount an individual resident in India can freely remit outside India per financial year for permissible current or capital account transactions?',
    options: [
      { id: 'opt_1', text: 'USD 1,00,000', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_2', text: 'USD 2,50,000', isCorrect: true, explanation: 'Correct! The LRS limit is USD 250,000 per financial year per resident individual.' },
      { id: 'opt_3', text: 'USD 5,00,000', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_4', text: 'USD 1,000,000', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'Under LRS scheme of RBI/FEMA, all resident individuals are allowed to freely remit up to USD 2,50,000 per financial year for any permissible current or capital account transactions.',
    mnemonic: 'LRS-250K: LRS limit = $250,000 per FY per individual!',
  },


  // =========================================================================
  // ADVANCED ACCOUNTING
  // =========================================================================

  // Adv Acc Ch 4 AS 20 EPS
  {
    id: 'acc_q_as20_1',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch4_presentation_as',
    chapterName: 'Adv Acc Ch 4: Presentation & Disclosures Based AS (AS 1, 3, 17, 18, 20, 24, 25)',
    conceptId: 'as_1_3_17_18_20_presentation',
    conceptName: 'AS 1 Policies, AS 3 Cash Flow, AS 17 Segment, AS 18 Related Party, AS 20 EPS',
    title: 'Weighted Average Number of Equity Shares under AS 20',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'Beta Ltd had 10,00,000 equity shares outstanding on 1st April 2025. On 1st October 2025, it issued 4,00,000 equity shares for cash. What is the weighted average number of equity shares for computing Basic EPS for FY 2025-26 under AS 20?',
    options: [
      { id: 'opt_1', text: '10,00,000 shares', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_2', text: '12,00,000 shares', isCorrect: true, explanation: 'Correct! 10,00,000 x (12/12) + 4,00,000 x (6/12) = 10,00,000 + 2,00,000 = 12,00,000 shares.' },
      { id: 'opt_3', text: '14,00,000 shares', isCorrect: false, explanation: 'Incorrect. 14 Lakhs is simple total without time-weighting.' },
      { id: 'opt_4', text: '11,00,000 shares', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'Weighted Average Shares = (10,00,000 x 12/12) + (4,00,000 x 6/12) = 10,00,000 + 2,00,000 = 12,00,000 shares as per AS 20 Earnings Per Share.',
    mnemonic: 'AS20-WEIGHTED: Time weight new shares issued for cash from date of issue!',
  },

  // Adv Acc Ch 5 AS 10 PPE
  {
    id: 'acc_q1_desc',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch5_assets_as',
    chapterName: 'Adv Acc Ch 5: Assets Based AS (AS 2, 10, 13, 16, 19, 26, 28)',
    conceptId: 'as_10_ppe',
    conceptName: 'AS 10 PPE Capitalization & Trial Run Netting',
    title: 'Capitalization of Machinery Installation Costs under AS 10',
    type: 'descriptive',
    category: 'descriptive_reasoning',
    examSource: 'May 2024 Past Paper & Question Bank',
    difficulty: 'Medium',
    questionText: 'Alpha Ltd imported heavy machinery for Rs 50,00,000. It paid import duties of Rs 5,00,000 (non-refundable), installation expenses of Rs 2,00,000, initial operating losses of Rs 1,50,000 before achieving normal production, and trial run costs of Rs 80,000 (sample sales generated Rs 20,000). Calculate the cost of machinery to be capitalized as per AS 10 (Revised).',
    descriptiveCriteria: {
      mandatoryKeywords: ['as 10', 'capitalized', 'import duty', 'installation', 'trial run', 'operating loss', 'excluded'],
      keyConcepts: [
        'Cost includes purchase price, non-refundable duties, directly attributable installation and trial run costs net of sample sale proceeds',
        'Initial operating losses incurred before achieving full capacity must be EXCLUDED and expensed to P&L',
        'Capitalized Cost = 50,00,000 + 5,00,000 + 2,00,000 + (80,000 - 20,000) = Rs 57,60,000'
      ],
      numericalValues: ['57,60,000', '5760000', '1,50,000'],
      provisionReference: 'AS 10 (Revised) - Property, Plant and Equipment',
      modelAnswer: `Under AS 10 (Revised) Property, Plant and Equipment, the cost of an item of PPE comprises its purchase price, non-refundable import duties/taxes, and any directly attributable costs of bringing the asset to the location and condition necessary for it to be capable of operating in the manner intended by management.

Cost Calculation:
1. Purchase Price: Rs 50,00,000
2. Import Duties (Non-refundable): Rs 5,00,000 (Add)
3. Installation Expenses: Rs 2,00,000 (Add)
4. Net Trial Run Cost (Rs 80,000 - Rs 20,000 sample sale): Rs 60,000 (Add)
5. Initial Operating Losses: Rs 1,50,000 -> EXCLUDED! (Expensed to Statement of P&L as per AS 10)

Total Capitalized Cost of Machinery = 50,00,000 + 5,00,000 + 2,00,000 + 60,000 = Rs 57,60,000.`,
      markingBreakdown: [
        { point: 'Citation of AS 10 cost inclusion rules', marks: 1.5 },
        { point: 'Treatment of initial operating losses (Expensed, not capitalized)', marks: 1.5 },
        { point: 'Net trial run calculation (80k - 20k = 60k)', marks: 1.0 },
        { point: 'Correct final capitalized figure (Rs 57,60,000)', marks: 1.0 },
      ],
    },
    solutionExplanation: 'AS 10 includes duties, installation, and net trial run. Operating losses before commercial scale CANNOT be capitalized.',
    mnemonic: 'AS10-COST: Directly attributable = YES. Operating losses = NO (P&L)!',
  },

  // Adv Acc Ch 5 AS 16 Borrowing Costs
  {
    id: 'acc_q3_desc_pyq',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch5_assets_as',
    chapterName: 'Adv Acc Ch 5: Assets Based AS (AS 2, 10, 13, 16, 19, 26, 28)',
    conceptId: 'as_16_borrowing_costs',
    conceptName: 'AS 16 Borrowing Costs & Active Development Suspension',
    title: 'Qualifying Asset & Capitalization Period under AS 16',
    type: 'descriptive',
    category: 'pyq',
    examSource: 'Nov 2023 ICAI Exam Paper',
    difficulty: 'Hard',
    questionText: 'Beta Ltd borrowed Rs 1 Crore at 12% p.a. on 1st April 2025 specifically for constructing a factory building (a qualifying asset). Construction activities started on 1st April 2025. Due to severe strike, construction was suspended from 1st July 2025 to 31st August 2025 (2 months). Construction was completed on 31st March 2026. Calculate borrowing cost to be capitalized as per AS 16.',
    descriptiveCriteria: {
      mandatoryKeywords: ['as 16', 'qualifying asset', 'suspension of capitalization', 'extended period', '10 months', '12%'],
      keyConcepts: [
        'A factory building is a qualifying asset taking substantial period to get ready',
        'Under AS 16, capitalization of borrowing costs shall be SUSPENDED during extended periods in which active development is interrupted (strike)',
        'Active development period = 12 months - 2 months strike = 10 months',
        'Borrowing cost capitalized = Rs 1 Crore x 12% x (10/12) = Rs 10,00,000 (Remaining 2 months Rs 2,00,000 charged to P&L)'
      ],
      numericalValues: ['10,00,000', '1000000', '2,00,000', '10/12'],
      provisionReference: 'AS 16 - Borrowing Costs (Para 17 & 18)',
      modelAnswer: `1. Qualifying Asset:
A factory building is a qualifying asset as it necessarily takes a substantial period of time to get ready for its intended use.

2. Suspension of Capitalization (Para 17 & 18 of AS 16):
Capitalization of borrowing costs should be SUSPENDED during extended periods in which active development is interrupted. Since the strike caused an extended abnormal interruption of 2 months (July & August), interest for these 2 months cannot be capitalized.

3. Calculation:
- Total Borrowing Cost for the year = Rs 1,00,00,000 x 12% = Rs 12,00,000
- Active Development Period = 12 months - 2 months = 10 months
- Borrowing Cost to be CAPITALIZED = Rs 12,00,000 x (10/12) = Rs 10,00,000
- Borrowing Cost to be EXPENSED to P&L = Rs 12,00,000 x (2/12) = Rs 2,00,000.`,
      markingBreakdown: [
        { point: 'Identification of factory building as qualifying asset', marks: 1.0 },
        { point: 'Citation of suspension rule during extended strike under AS 16', marks: 2.0 },
        { point: 'Correct 10-month capitalization calculation (Rs 10,00,000)', marks: 2.0 },
      ],
    },
    solutionExplanation: 'Strike/abnormal delay = Active construction suspended = Stop capitalizing interest! Charge interest during strike to P&L.',
    mnemonic: 'AS16-SUSPEND: Abnormal strike period = Pause capitalization, charge to P&L!',
  },

  // Adv Acc Ch 10 AS 21 Consolidation
  {
    id: 'acc_q7_desc_pyq',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch10_consolidation_as',
    chapterName: 'Adv Acc Ch 10: Consolidated Financial Statements (AS 21, 23, 27)',
    conceptId: 'cost_of_control_goodwill',
    conceptName: 'AS 21 Goodwill / Capital Reserve & Non-Controlling Interest (NCI)',
    title: 'Calculation of Goodwill / Capital Reserve on Acquisition under AS 21',
    type: 'descriptive',
    category: 'pyq',
    examSource: 'May 2024 Past Year Paper',
    difficulty: 'Hard',
    questionText: 'Holding Co "H Ltd" acquired 80% shares of Subsidiary "S Ltd" on 1st April 2025 for Rs 12,00,000. On that date, S Ltd had Share Capital of Rs 10,00,000 and General Reserve of Rs 3,00,000. Calculate Goodwill / Capital Reserve and Minority Interest (NCI) as on date of acquisition as per AS 21.',
    descriptiveCriteria: {
      mandatoryKeywords: ['as 21', 'goodwill', 'cost of control', 'minority interest', 'capital reserve', '10,40,000', '1,60,000', '2,60,000'],
      keyConcepts: [
        'Total net assets of S Ltd on acquisition date = Share Capital (10L) + Pre-acquisition Reserve (3L) = Rs 13,00,000',
        'H Ltd share in net assets (80%) = 80% of 13,00,000 = Rs 10,40,000',
        'Cost of investment = Rs 12,00,000',
        'Goodwill = Cost of Investment (12L) - H Ltd share in net assets (10.4L) = Rs 1,60,000',
        'Minority Interest (20%) = 20% of 13,00,000 = Rs 2,60,000'
      ],
      numericalValues: ['1,60,000', '2,60,000', '10,40,000', '13,00,000'],
      provisionReference: 'AS 21 - Consolidated Financial Statements',
      modelAnswer: `Under AS 21 Consolidated Financial Statements:

1. Net Assets of Subsidiary S Ltd on Acquisition Date:
- Share Capital: Rs 10,00,000
- Pre-acquisition General Reserve: Rs 3,00,000
- Total Net Assets on Acquisition Date = Rs 13,00,000

2. H Ltd Share in Net Assets (80%):
- H Ltd's 80% share = 80% x Rs 13,00,000 = Rs 10,40,000

3. Cost of Control (Goodwill / Capital Reserve):
- Cost of Investment paid by H Ltd = Rs 12,00,000
- Less: H Ltd share in Net Assets = Rs 10,40,000
- Excess paid = GOODWILL of Rs 1,60,000.

4. Minority Interest (20%):
- Minority Share (20%) in total net assets = 20% x Rs 13,00,000 = Rs 2,60,000.`,
      markingBreakdown: [
        { point: 'Computation of total net assets on acquisition date (Rs 13,00,000)', marks: 1.5 },
        { point: 'Computation of H Ltd 80% share (Rs 10,40,000)', marks: 1.0 },
        { point: 'Calculation of Goodwill (Rs 1,60,000)', marks: 1.5 },
        { point: 'Calculation of Minority Interest (Rs 2,60,000)', marks: 1.0 },
      ],
    },
    solutionExplanation: 'Goodwill = Price Paid - Share of Net Assets. Minority Interest = Remaining % x Total Net Assets.',
    mnemonic: 'AS21-GOODWILL: Price Paid > Share in Net Assets = GOODWILL asset!',
  },

  // Adv Acc Ch 12 Buyback
  {
    id: 'acc_q_buyback_1',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch12_buyback_securities',
    chapterName: 'Adv Acc Ch 12: Buy Back of Securities',
    conceptId: 'buyback_journal_entries_crr_creation',
    conceptName: 'Buyback Accounting, Capital Redemption Reserve (CRR) & Debt-Equity Ratio',
    title: 'Creation of Capital Redemption Reserve (CRR) on Buyback',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'A company buys back 1,00,000 equity shares of face value Rs 10 each at Rs 25 per share out of free reserves. What amount must be transferred to the Capital Redemption Reserve (CRR) account under Section 69 of Companies Act 2013?',
    options: [
      { id: 'opt_1', text: 'Rs 10,00,000 (Nominal Value)', isCorrect: true, explanation: 'Correct! Section 69 mandates that a sum equal to the NOMINAL VALUE of shares bought back out of free reserves must be transferred to CRR (1,00,000 x 10 = Rs 10,00,000).' },
      { id: 'opt_2', text: 'Rs 25,00,000 (Total Buyback Amount)', isCorrect: false, explanation: 'Incorrect. Premium paid (Rs 15 Lakhs) is written off against security premium/free reserves, not transferred to CRR.' },
      { id: 'opt_3', text: 'Rs 15,00,000 (Premium Amount)', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_4', text: 'Nil', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'Under Sec 69 of Companies Act 2013, when shares are bought back out of free reserves or securities premium, a sum equal to the nominal value of shares so purchased shall be transferred to Capital Redemption Reserve (CRR).',
    mnemonic: 'BUYBACK-CRR: CRR transfer = NOMINAL VALUE of shares bought back!',
  },

  // Adv Acc Ch 13 Amalgamation
  {
    id: 'acc_q_amalg_1',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch13_amalgamation_companies',
    chapterName: 'Adv Acc Ch 13: Amalgamation of Companies (AS 14)',
    conceptId: 'amalgamation_purchase_method_pooling',
    conceptName: 'Purchase Method vs Pooling of Interest Method Accounting Entries',
    title: 'Treatment of Reserves in Amalgamation in the Nature of Merger (AS 14)',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Medium',
    questionText: 'Under AS 14 Accounting for Amalgamation, in an amalgamation in the nature of MERGER (Pooling of Interests method), how are the reserves of the transferor company recorded in the books of the transferee company?',
    options: [
      { id: 'opt_1', text: 'All reserves of transferor company are preserved and recorded at book value', isCorrect: true, explanation: 'Correct! Under Pooling of Interests method, all reserves (statutory, free, capital) of the transferor company are preserved in the same form.' },
      { id: 'opt_2', text: 'Only statutory reserves are recorded via Amalgamation Adjustment Reserve', isCorrect: false, explanation: 'Incorrect. Recording only statutory reserves via Amalgamation Adjustment Reserve is required under Purchase method!' },
      { id: 'opt_3', text: 'No reserves are recorded in transferee company', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_4', text: 'Reserves are adjusted against Goodwill only', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'In Pooling of Interests Method (Merger), all assets, liabilities, AND RESERVES of transferor company are incorporated at book values in transferee company. Statutory reserves adjustment via Amalgamation Adjustment Deficit applies only in Purchase Method.',
    mnemonic: 'MERGER-RESERVES: Pooling method preserves ALL reserves as they are!',
  },

  // Adv Acc Ch 14 Internal Reconstruction
  {
    id: 'acc_q_recon_1',
    subjectId: 'advanced_accounts',
    subjectName: 'Advanced Accounts',
    chapterId: 'acc_ch14_internal_reconstruction',
    chapterName: 'Adv Acc Ch 14: Accounting for Reconstruction of Companies',
    conceptId: 'capital_reduction_account_entries',
    conceptName: 'Capital Reduction / Reorganisation Account Entries & Balance Sheet',
    title: 'Transfer of Balance in Capital Reduction Account',
    type: 'mcq',
    category: 'conceptual_mcq',
    difficulty: 'Easy',
    questionText: 'After writing off all accumulated losses, preliminary expenses, and goodwill under an internal reconstruction scheme, any remaining credit balance in the Capital Reduction Account is transferred to which reserve?',
    options: [
      { id: 'opt_1', text: 'Capital Reserve', isCorrect: true, explanation: 'Correct! Any surplus remaining in the Capital Reduction / Reorganisation account is transferred to Capital Reserve.' },
      { id: 'opt_2', text: 'General Reserve', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_3', text: 'Securities Premium', isCorrect: false, explanation: 'Incorrect.' },
      { id: 'opt_4', text: 'Statement of Profit and Loss', isCorrect: false, explanation: 'Incorrect.' },
    ],
    solutionExplanation: 'Surplus credit balance remaining in Capital Reduction Account after meeting all write-offs represents capital gain and is transferred to Capital Reserve.',
    mnemonic: 'RECON-SURPLUS: Capital Reduction Balance -> Capital Reserve!',
  },
];
