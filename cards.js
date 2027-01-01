/* OpenLaw seed content pack — situation cards, Hong Kong + Alberta.
 * Every fact here was checked against the official source listed on its card on the date in `checked`.
 * Rules (law.js enforces them; test.js fails if any breaks):
 *  - every card has a place (hk / ab) — a card without a place is a defect;
 *  - every card has at least one source, all on an official or public-legal-information host;
 *  - every card has EN and 繁中 for every field;
 *  - every card has a `checked` date, within its situation's `reviewDays` (default and max 365);
 *  - every card has a public review log (`reviews`) and its newest source review date equals `checked`;
 *  - every card has `kid` (EN + 繁中): one plain line a child can follow, restating only what the card says (D10).
 *    Adding it logs a wording review (`scope: 'reading'`): no sources re-read, so `checked` does not move.
 * Plain data, no build. Exposes window.OPENLAW_CARDS and module.exports.
 */
(function (root) {
  'use strict';

  var DATA = {
    updated: '2027-01-01',
    situations: [
      // reviewDays: tenancy + employment limits move often → 180; wills → 365 (DECISIONS.md D3)
      { id: 'deposit', en: 'My landlord kept my deposit', zh: '業主唔還按金', reviewDays: 180 },
      { id: 'fired', en: 'I was let go from my job', zh: '我俾公司炒咗', reviewDays: 180 },
      { id: 'will', en: 'I want to make a will', zh: '我想立遺囑', reviewDays: 365 },
      // pack 2 (DECISIONS.md D2/D3): death cards carry money thresholds and court procedure that move → 180; police = Charter + Criminal Code → 365
      { id: 'death', en: 'A family member has died', zh: '屋企人過咗身', reviewDays: 180 },
      { id: 'police', en: 'The police want to question me', zh: '警察要問我嘢', reviewDays: 365 },
      // pack 3 (DECISIONS.md D3): marriage/divorce = grounds, residence and time limits that change rarely, no fees printed → 365;
      // a sales dispute carries money limits (HK$75,000 SCT, $100,000 Alberta Court of Justice) and a Consumer Protection Act amended in 2026 → 180
      { id: 'marriage', en: 'I am getting married or divorced', zh: '我要結婚或者離婚', reviewDays: 365 },
      { id: 'sale', en: 'A seller will not put things right', zh: '買咗嘢出問題，商戶唔肯負責', reviewDays: 180 },
      // pack 4 (DECISIONS.md D12): debt collectors = rules in a regulation amended in 2026 (Alberta) and bank-code guidance (Hong Kong),
      // limitation periods; court papers = money limits (HK$75,000; $100,000) and filing deadlines → both 180
      { id: 'debt', en: 'A debt collector is chasing me', zh: '收數公司追我還錢', reviewDays: 180 },
      { id: 'sued', en: 'I have been sued — court papers arrived', zh: '我俾人告 — 收到法庭文件', reviewDays: 180 },
      // pack 5 (DECISIONS.md D13): money limits (HK$75,000; Alberta $6,000 reporting threshold, reviewed yearly) and a brand-new Alberta system → 180
      { id: 'accident', en: 'I was in a car accident', zh: '我遇到交通意外', reviewDays: 180 }
    ],
    cards: [
      // ---------------------------------------------------------------- deposit
      {
        id: 'hk-deposit', situation: 'deposit', place: 'hk', checked: '2026-12-06',
        reviews: [
          {
            "date": "2026-12-06",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.clic.org.hk/en/topics/landlord_tenant/handoverMatters",
              "https://clic.org.hk/en/topics/landlord_tenant/subdividedFlats/regulated_tenancies_of_subdivided_units/rental_deposit",
              "https://www.rvd.gov.hk/en/our_services/tenancy_matters.html",
              "https://www.judiciary.hk/en/court_services_facilities/sc.html"
            ],
            "what": {
              "en": "No statutory deadline for returning a deposit on an ordinary private flat; the 7-day rule for regulated subdivided units; Small Claims Tribunal limit of HK$75,000 with no legal representation; free tenancy advice and mediation from the Rating and Valuation Department.",
              "zh": "一般私人樓宇還按金冇法定限期；受規管劏房 7 日還按金規定；小額錢債審裁處上限 HK$75,000、不准律師代表；差餉物業估價署免費租務諮詢同調解。"
            },
            "fixed": {
              "en": "Added the 7-day deposit rule for regulated subdivided units.",
              "zh": "補上受規管劏房 7 日還按金規定。"
            },
            "gaps": {
              "en": "Cap. 7 and Cap. 338 are cited at Part / ordinance level from the CLIC and Judiciary pages; their section numbers were not read in the ordinance text.",
              "zh": "第 7 章同第 338 章只按社區法網及司法機構頁面引用到「部」／條例層面；未喺條例原文逐條核對條號。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-06, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-06 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Your tenancy agreement decides when the deposit comes back; if your landlord will not pay, you can claim it at the Small Claims Tribunal yourself.',
          kid: 'A deposit is your money, kept for a while. Your rental paper says when it comes back. If it does not, a small court can help.',
          law: [
            'For an ordinary private flat, no Hong Kong law sets a deadline for returning the deposit. The tenancy agreement says when it is due and what may be taken off it.',
            'Regulated subdivided units (劏房) are different: the landlord must return the deposit within 7 days after you hand the unit back, once any money you owe is settled.'
          ],
          options: [
            'Ask in writing, with your move-out photos and the agreement, for the deposit or a list of what was taken off and why.',
            'The Rating and Valuation Department gives free advice and mediation on tenancy matters.',
            'Claims up to HK$75,000 go to the Small Claims Tribunal. Lawyers may not represent either side there, so you present it yourself.'
          ],
          mistake: 'Moving out without photos of the flat’s condition. Normal wear and tear is not damage, but without evidence it becomes your word against the landlord’s.',
          advanced: [
            'Landlord and Tenant (Consolidation) Ordinance (Cap. 7), Part IVA — regulated tenancies of subdivided units, including the 7-day deposit rule.',
            'Small Claims Tribunal Ordinance (Cap. 338) — monetary claims not exceeding HK$75,000; no legal representation.'
          ]
        },
        zh: {
          oneLine: '幾時還按金，睇租約點寫；業主唔肯還，你可以自己去小額錢債審裁處追。',
          kid: '按金係你嘅錢，暫時俾業主保管。幾時還，睇租約；唔還，可以去小額錢債審裁處追。',
          law: [
            '一般私人樓宇，香港法例冇規定業主幾多日內要還按金。幾時還、可以扣咩，由租約決定。',
            '受規管嘅劏房唔同：你交還單位、欠款清咗之後，業主要喺 7 日內還按金。'
          ],
          options: [
            '用書面（短訊／電郵都得）要求還按金，或者列明扣咗咩、點解扣，附上租約同搬走時影嘅相。',
            '差餉物業估價署為業主同租客提供免費租務諮詢同調解。',
            'HK$75,000 或以下嘅申索，可以去小額錢債審裁處。嗰度唔准律師代表任何一方，你要自己講。'
          ],
          mistake: '搬走時冇影低單位狀況。正常損耗唔算損壞，但冇證據就變成你一句、業主一句。',
          advanced: [
            '《業主與租客（綜合）條例》（第 7 章）第 IVA 部 — 劏房受規管租賃，包括 7 日還按金規定。',
            '《小額錢債審裁處條例》（第 338 章）— 申索款額不超過 HK$75,000；不准法律代表。'
          ]
        },
        sources: [
          { url: 'https://www.clic.org.hk/en/topics/landlord_tenant/handoverMatters', en: 'CLIC (HKU) — handover matters', zh: '社區法網（港大）— 交還物業' },
          { url: 'https://clic.org.hk/en/topics/landlord_tenant/subdividedFlats/regulated_tenancies_of_subdivided_units/rental_deposit', en: 'CLIC — subdivided units: rental deposit', zh: '社區法網 — 劏房：按金' },
          { url: 'https://www.rvd.gov.hk/en/our_services/tenancy_matters.html', en: 'Rating and Valuation Department — tenancy services', zh: '差餉物業估價署 — 租務服務' },
          { url: 'https://www.judiciary.hk/en/court_services_facilities/sc.html', en: 'Judiciary — Small Claims Tribunal', zh: '司法機構 — 小額錢債審裁處' }
        ]
      },
      {
        id: 'ab-deposit', situation: 'deposit', place: 'ab', checked: '2026-12-06',
        reviews: [
          {
            "date": "2026-12-06",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.alberta.ca/ending-a-tenancy",
              "https://www.alberta.ca/starting-a-tenancy",
              "https://www.alberta.ca/rtdrs-overview",
              "https://kings-printer.alberta.ca/documents/Acts/R17P1.pdf"
            ],
            "what": {
              "en": "Residential Tenancies Act s. 43(1) one-month cap, s. 46(2) 10-day return or statement of account, s. 46(6) with the s. 19 inspection reports, s. 48 court route; RTDRS as the alternative to court.",
              "zh": "Residential Tenancies Act s. 43(1) 一個月租上限、s. 46(2) 10 日還按金或結算表、s. 46(6) 連 s. 19 驗樓報告、s. 48 上法院途徑；RTDRS 作為法院以外嘅選擇。"
            },
            "gaps": {
              "en": "Nothing open: every section cited on this card was read in the Act text linked above.",
              "zh": "冇未核實項目：卡上每條引用條文都已喺上面連結嘅法例全文讀過。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-06, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-06 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Within 10 days of you moving out, your landlord must return the deposit with interest, or give you a written list of deductions and the balance.',
          kid: 'When you move out, the landlord has 10 days to give your deposit back, or to write down why some was kept.',
          law: [
            'A security deposit can be no more than one month’s rent.',
            'Within 10 days after you give up possession, the landlord must return the deposit plus interest, or give you a statement of account listing deductions and return the rest. If an amount cannot be known yet, they give an estimate in 10 days and the final statement within 30.',
            'If the landlord did not do the move-in and move-out inspection reports, they cannot deduct for damage from the deposit.'
          ],
          options: [
            'Ask for the deposit or the statement in writing, and keep your copy of both inspection reports.',
            'Bring the dispute to the Residential Tenancy Dispute Resolution Service (RTDRS) — faster and cheaper than court — or to the Alberta Court of Justice.'
          ],
          mistake: 'Skipping the move-out inspection. The report protects you: without the required reports, the landlord loses the right to take damage costs out of your deposit.',
          advanced: [
            'Residential Tenancies Act, s. 43(1) — deposit capped at one month’s rent.',
            'Residential Tenancies Act, s. 46(2) — 10-day return or statement of account; s. 46(6) — no damage deduction without the s. 19 inspection reports.',
            'Residential Tenancies Act, s. 48 — disputes may go to the Court of Justice (now the Alberta Court of Justice).'
          ]
        },
        zh: {
          oneLine: '你搬走後 10 日內，業主要連利息還按金，或者書面列明扣咗咩、還返餘額。',
          kid: '你搬走之後，業主有 10 日還按金，或者寫低點解扣咗啲。',
          law: [
            '按金最多一個月租。',
            '你交還單位後 10 日內，業主要連利息還按金，或者俾你一份列明扣款嘅結算單，再還返餘數。如果有啲數一時計唔到，可以 10 日內先俾估算，30 日內俾最終結算。',
            '業主如果冇做入住同搬走嘅驗屋報告，就唔可以因為損壞而喺按金扣錢。'
          ],
          options: [
            '書面要求還按金或結算單，並保留兩份驗屋報告嘅副本。',
            '可以交 Residential Tenancy Dispute Resolution Service（RTDRS）處理 — 比法院快同平 — 或者去 Alberta Court of Justice。'
          ],
          mistake: '搬走時唔做驗屋。份報告係保護你：冇齊法定報告，業主就無權喺按金扣損壞費。',
          advanced: [
            'Residential Tenancies Act 第 43(1) 條 — 按金上限一個月租。',
            'Residential Tenancies Act 第 46(2) 條 — 10 日內還按金或俾結算單；第 46(6) 條 — 冇第 19 條驗屋報告不得扣損壞費。',
            'Residential Tenancies Act 第 48 條 — 爭議可交 Court of Justice（現稱 Alberta Court of Justice）。'
          ]
        },
        sources: [
          { url: 'https://www.alberta.ca/ending-a-tenancy', en: 'Alberta.ca — ending a tenancy', zh: 'Alberta 政府 — 終止租約' },
          { url: 'https://www.alberta.ca/starting-a-tenancy', en: 'Alberta.ca — starting a tenancy', zh: 'Alberta 政府 — 開始租約' },
          { url: 'https://www.alberta.ca/rtdrs-overview', en: 'Alberta.ca — RTDRS', zh: 'Alberta 政府 — RTDRS' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/R17P1.pdf', en: 'Residential Tenancies Act (full text)', zh: 'Residential Tenancies Act（全文）' }
        ]
      },
      // ---------------------------------------------------------------- fired
      {
        id: 'hk-fired', situation: 'fired', place: 'hk', checked: '2026-12-06',
        reviews: [
          {
            "date": "2026-12-06",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.labour.gov.hk/eng/faq/cap57d_whole.htm",
              "https://www.labour.gov.hk/eng/faq/cap57l_whole.htm",
              "https://www.labour.gov.hk/eng/news/MECAB_20210917.htm"
            ],
            "what": {
              "en": "Notice rules (as in the contract, at least 7 days; one month if none agreed), probation, severance after 24 months, long service payment after 5 years, and the MECAB claim limit.",
              "zh": "通知期規則（按合約、最少 7 日；冇約定就一個月）、試用期、做滿 24 個月嘅遣散費、做滿 5 年嘅長期服務金，同小額薪酬索償仲裁處上限。"
            },
            "fixed": {
              "en": "MECAB limit corrected to HK$15,000 per claimant (claims from 17 September 2021), not HK$8,000.",
              "zh": "小額薪酬索償仲裁處上限更正為每人 HK$15,000（2021 年 9 月 17 日起嘅申索），唔係 HK$8,000。"
            },
            "gaps": {
              "en": "Employment Ordinance (Cap. 57) section numbers were not read in the ordinance text, so the card cites Parts only. Whether the Labour Relations Division service is free was not confirmed, so the card does not say \"free\".",
              "zh": "《僱傭條例》（第 57 章）條號未喺條例原文核對，所以卡上只引用到「部」。勞資關係科服務係咪免費未確認，所以卡上冇講「免費」。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-06, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-06 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Your employer must give the notice in your contract (at least 7 days, or one month if none was agreed) or pay you wages instead — and after 2 or 5 years you may be owed more.',
          kid: 'If your boss ends your job, they must tell you ahead of time or pay you for that time. Working there longer can mean extra money.',
          law: [
            'Notice: as your contract says, but not less than 7 days. If your contract says nothing about notice, it is at least one month. Either side can pay wages in lieu of notice instead.',
            'On probation: no notice is needed in the first month. After the first month, as agreed but not less than 7 days.',
            'Severance payment: if you have worked at least 24 months under a continuous contract and are dismissed because of redundancy, or laid off.',
            'Long service payment: if you have worked at least 5 years and are dismissed for any reason other than redundancy or summary dismissal for serious misconduct. You cannot get both payments.'
          ],
          options: [
            'Ask for the dismissal reason and your final pay breakdown in writing.',
            'Go to the Labour Department’s Labour Relations Division for consultation and conciliation.',
            'If conciliation fails: claims up to HK$15,000 per person (up to 10 people) go to the Minor Employment Claims Adjudication Board; larger claims go to the Labour Tribunal.'
          ],
          mistake: 'Thinking “they paid my notice, so we’re done.” Notice pay is separate from severance or long service payment, and from untaken annual leave and other wages owed.',
          advanced: [
            'Employment Ordinance (Cap. 57) — termination by notice or wages in lieu; severance payment (Part VA); long service payment (Part VB).',
            'MECAB limit: HK$15,000 per claimant for claims arising on or after 17 September 2021 (HK$8,000 for claims arising wholly before).'
          ]
        },
        zh: {
          oneLine: '老闆要按合約俾通知期（最少 7 日；合約冇寫就最少一個月），或者俾代通知金 — 做滿 2 年或 5 年，可能仲有錢收。',
          kid: '老闆唔請你，要預早通知，或者補返嗰段時間嘅人工。做得耐，可能仲有額外嘅錢。',
          law: [
            '通知期：按合約，但最少 7 日。合約冇講通知期，就最少一個月。雙方都可以用代通知金代替。',
            '試用期：頭一個月唔使通知。一個月後按合約，但最少 7 日。',
            '遣散費：連續合約做滿 24 個月，因裁員被解僱或被停工。',
            '長期服務金：做滿 5 年，被解僱而唔係因為裁員，亦唔係因嚴重行為不當被即時解僱。兩樣只可以攞其一。'
          ],
          options: [
            '書面要求公司講明解僱原因同最後糧單點計。',
            '去勞工處勞資關係科，諮詢同調停。',
            '調停唔成功：每人 HK$15,000 或以下（最多 10 人）去小額薪酬索償仲裁處；金額更大去勞資審裁處。'
          ],
          mistake: '以為「俾咗代通知金就完」。代通知金同遣散費／長期服務金、未放嘅年假、其他欠薪，全部係分開計。',
          advanced: [
            '《僱傭條例》（第 57 章）— 通知終止或代通知金；遣散費（第 VA 部）；長期服務金（第 VB 部）。',
            '小額薪酬索償仲裁處上限：2021 年 9 月 17 日或之後產生嘅申索，每名申索人 HK$15,000（之前產生嘅為 HK$8,000）。'
          ]
        },
        sources: [
          { url: 'https://www.labour.gov.hk/eng/faq/cap57d_whole.htm', en: 'Labour Department — termination of contract', zh: '勞工處 — 終止僱傭合約' },
          { url: 'https://www.labour.gov.hk/eng/faq/cap57l_whole.htm', en: 'Labour Department — severance and long service payment', zh: '勞工處 — 遣散費及長期服務金' },
          { url: 'https://www.labour.gov.hk/eng/news/MECAB_20210917.htm', en: 'Labour Department — MECAB limit', zh: '勞工處 — 小額薪酬索償仲裁處上限' }
        ]
      },
      {
        id: 'ab-fired', situation: 'fired', place: 'ab', checked: '2026-12-06',
        reviews: [
          {
            "date": "2026-12-06",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.alberta.ca/employment-standards-termination-and-lay-off",
              "https://www.alberta.ca/file-employment-standards-complaint",
              "https://kings-printer.alberta.ca/documents/Acts/E09.pdf"
            ],
            "what": {
              "en": "Employment Standards Code s. 55(2) and s. 56 notice table, s. 57(1) termination pay; the 6-month complaint window; severance left to common law.",
              "zh": "Employment Standards Code s. 55(2) 同 s. 56 通知期表、s. 57(1) 代通知金；6 個月投訴期限；遣散費交由普通法決定。"
            },
            "gaps": {
              "en": "Nothing open: every section cited on this card was read in the Act text linked above.",
              "zh": "冇未核實項目：卡上每條引用條文都已喺上面連結嘅法例全文讀過。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-06, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-06 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'After 90 days on the job, your employer owes you written notice or termination pay — 1 to 8 weeks depending on how long you worked — and a court may award more.',
          kid: 'After 90 days at a job, your boss must tell you in writing before letting you go, or pay you instead.',
          law: [
            'Minimum notice from your employer, by length of employment: 90 days or less — none; over 90 days to under 2 years — 1 week; 2 to under 4 years — 2 weeks; 4 to under 6 — 4 weeks; 6 to under 8 — 5 weeks; 8 to under 10 — 6 weeks; 10 years or more — 8 weeks.',
            'Notice must be in writing. The employer can pay termination pay instead of notice, or combine the two.',
            'No notice is owed for just cause, or when a fixed term of 12 months or less simply ends.'
          ],
          options: [
            'Check your final pay against the table above.',
            'File a complaint with Alberta Employment Standards — up to 6 months after your last day of work.',
            'These are minimums. Under common law (“reasonable notice”) some employees are owed more; that is decided in court, so talk to a lawyer if the gap looks large.'
          ],
          mistake: 'Treating the Employment Standards weeks as the most you can get. They are the floor; longer-serving and senior employees are often owed more at common law.',
          advanced: [
            'Employment Standards Code, s. 55(2) and s. 56 — notice periods; s. 57(1) — termination pay instead of notice.',
            'Severance pay is decided under common law, not by the Employment Standards Code (Alberta.ca).'
          ]
        },
        zh: {
          oneLine: '做滿 90 日之後，老闆要俾書面通知或終止薪酬 — 視乎年資 1 至 8 星期 — 法院仲可能判多啲。',
          kid: '做滿 90 日之後，老闆要你走之前要書面通知，或者俾錢代替。',
          law: [
            '僱主最低通知期（按年資）：90 日或以下 — 無；超過 90 日至未滿 2 年 — 1 星期；2 至未滿 4 年 — 2 星期；4 至未滿 6 年 — 4 星期；6 至未滿 8 年 — 5 星期；8 至未滿 10 年 — 6 星期；10 年或以上 — 8 星期。',
            '通知一定要書面。僱主可以用終止薪酬代替通知，或者兩者夾埋。',
            '有合理理由（just cause）解僱，或者 12 個月或以下嘅定期合約自然完結，就唔使通知。'
          ],
          options: [
            '用上面個表對一對最後糧單。',
            '向 Alberta Employment Standards 投訴 — 最後一日上班後 6 個月內。',
            '以上係最低標準。根據普通法（「合理通知」），有啲僱員應得更多；呢個要法院決定，差距大就搵律師傾。'
          ],
          mistake: '以為 Employment Standards 嘅星期數就係最多。佢係底線；年資長、職位高嘅僱員，普通法下通常應得更多。',
          advanced: [
            'Employment Standards Code 第 55(2)、56 條 — 通知期；第 57(1) 條 — 以終止薪酬代替通知。',
            '遣散費（severance pay）由普通法決定，Employment Standards Code 冇規定（Alberta 政府網站）。'
          ]
        },
        sources: [
          { url: 'https://www.alberta.ca/employment-standards-termination-and-lay-off', en: 'Alberta.ca — termination and layoff', zh: 'Alberta 政府 — 終止僱傭及停工' },
          { url: 'https://www.alberta.ca/file-employment-standards-complaint', en: 'Alberta.ca — file a complaint', zh: 'Alberta 政府 — 投訴' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/E09.pdf', en: 'Employment Standards Code (full text)', zh: 'Employment Standards Code（全文）' }
        ]
      },
      // ---------------------------------------------------------------- will
      {
        id: 'hk-will', situation: 'will', place: 'hk', checked: '2026-12-06',
        reviews: [
          {
            "date": "2026-12-06",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.clic.org.hk/en/topics/probate/making_a_will/requirements_for_valid_will",
              "https://www.clic.org.hk/en/topics/probate/revocation_of_wills",
              "https://www.clic.org.hk/en/topics/probate/administering_the_estate/faq/deceased_made_no_will",
              "https://www.elegislation.gov.hk/hk/cap30"
            ],
            "what": {
              "en": "Wills Ordinance (Cap. 30) s. 4 age, s. 5(1) execution, s. 10 gifts to witnesses void, revocation by marriage; Intestates’ Estates Ordinance (Cap. 73) s. 4 when there is no will.",
              "zh": "《遺囑條例》（第 30 章）s. 4 年齡、s. 5(1) 簽立、s. 10 見證人受益無效、結婚撤銷遺囑；《無遺囑者遺產條例》（第 73 章）s. 4 冇遺囑點分。"
            },
            "fixed": {
              "en": "Revocation by marriage corrected to s. 14 (not s. 13).",
              "zh": "結婚撤銷遺囑更正為 s. 14（唔係 s. 13）。"
            },
            "gaps": {
              "en": "The subsections of Cap. 30 s. 14 were not read. elegislation.gov.hk refuses scripted clients, so its link is checked by hand, not by the daily automated link check.",
              "zh": "第 30 章 s. 14 嘅分條未讀。elegislation.gov.hk 拒絕程式存取，所以佢嘅連結靠人手檢查，唔喺每日自動連結檢查之內。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-06, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-06 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Write it, sign it in front of two witnesses who are there at the same time, and never let a beneficiary witness it — and know that getting married cancels it.',
          kid: 'A will is a paper that says who gets your things. Sign it while two people watch, and they should get nothing from it.',
          law: [
            'You must be 18 or over (narrow exceptions apply).',
            'The will must be in writing and signed by you, with your signature made or acknowledged in front of at least two witnesses present at the same time; each witness then signs in your presence.',
            'If a witness, or a witness’s spouse, is a beneficiary, their gift is void — the rest of the will still stands.',
            'Getting married automatically revokes an existing will, unless it was made in contemplation of that marriage.'
          ],
          options: [
            'For a simple estate you can write your own will; for property, a business or a blended family, have a lawyer draft it.',
            'Make a new will after you marry.',
            'If someone dies without a will, the Intestates’ Estates Ordinance decides who inherits — not the family’s wishes.'
          ],
          mistake: 'Asking a family member who inherits to be the witness. The will is still valid, but that person loses their gift.',
          advanced: [
            'Wills Ordinance (Cap. 30), s. 4 — age; s. 5(1) — execution formalities; s. 10 — gifts to attesting witnesses or their spouses void; s. 14 — revocation by marriage.',
            'Intestates’ Estates Ordinance (Cap. 73), s. 4 — distribution when there is no will.'
          ]
        },
        zh: {
          oneLine: '寫低、喺兩個同時在場嘅見證人面前簽，見證人唔可以係受益人 — 仲要記住：結婚會令舊遺囑失效。',
          kid: '遺囑寫明你啲嘢留俾邊個。簽嘅時候要有兩個人喺度睇，佢哋最好唔係分到嘢嘅人。',
          law: [
            '要年滿 18 歲（有少數例外）。',
            '遺囑要書面，由你簽署，簽名要喺最少兩個同時在場嘅見證人面前作出或確認；見證人再喺你面前簽。',
            '見證人或者見證人嘅配偶如果係受益人，佢嗰份遺贈無效 — 其餘部分照樣有效。',
            '結婚會自動撤銷之前嘅遺囑，除非嗰份遺囑係預期同嗰個人結婚而立嘅。'
          ],
          options: [
            '財產簡單可以自己寫；有物業、生意或者重組家庭，搵律師草擬。',
            '結婚之後重新立遺囑。',
            '冇遺囑而過身，由《無遺囑者遺產條例》決定邊個繼承 — 唔係由家人意願決定。'
          ],
          mistake: '叫會分到遺產嘅家人做見證人。遺囑仍然有效，但嗰個人會失去佢嗰份。',
          advanced: [
            '《遺囑條例》（第 30 章）第 4 條 — 年齡；第 5(1) 條 — 簽立手續；第 10 條 — 給見證人或其配偶嘅遺贈無效；第 14 條 — 因結婚而撤銷。',
            '《無遺囑者遺產條例》（第 73 章）第 4 條 — 冇遺囑時嘅分配。'
          ]
        },
        sources: [
          { url: 'https://www.clic.org.hk/en/topics/probate/making_a_will/requirements_for_valid_will', en: 'CLIC (HKU) — requirements for a valid will', zh: '社區法網（港大）— 有效遺囑嘅要求' },
          { url: 'https://www.clic.org.hk/en/topics/probate/revocation_of_wills', en: 'CLIC — revocation of wills', zh: '社區法網 — 撤銷遺囑' },
          { url: 'https://www.clic.org.hk/en/topics/probate/administering_the_estate/faq/deceased_made_no_will', en: 'CLIC — when there is no will', zh: '社區法網 — 冇遺囑點算' },
          { url: 'https://www.elegislation.gov.hk/hk/cap30', en: 'Wills Ordinance (Cap. 30) — official text', zh: '《遺囑條例》（第 30 章）— 官方文本' }
        ]
      },
      {
        id: 'ab-will', situation: 'will', place: 'ab', checked: '2026-12-06',
        reviews: [
          {
            "date": "2026-12-06",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.alberta.ca/wills-in-alberta",
              "https://kings-printer.alberta.ca/documents/Acts/W12P2.pdf"
            ],
            "what": {
              "en": "Wills and Succession Act s. 13 age, s. 15 formal will, s. 16 holograph will, s. 21 gifts to witnesses, s. 23(2) marriage does not revoke, s. 25 divorce, Part 3 (s. 59) intestacy.",
              "zh": "Wills and Succession Act s. 13 年齡、s. 15 正式遺囑、s. 16 親筆遺囑、s. 21 見證人受益、s. 23(2) 結婚唔撤銷、s. 25 離婚、第 3 部（s. 59）無遺囑繼承。"
            },
            "fixed": {
              "en": "Added the s. 21(2) exceptions for gifts to witnesses, and that divorce cancels gifts to the ex \"unless the court finds contrary intention\".",
              "zh": "補上 s. 21(2) 見證人受益嘅例外，同埋離婚取消俾前度嘅饋贈「除非法院認為另有意圖」。"
            },
            "gaps": {
              "en": "Nothing open: every section cited on this card was read in the Act text linked above.",
              "zh": "冇未核實項目：卡上每條引用條文都已喺上面連結嘅法例全文讀過。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-06, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-06 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Sign it in front of two witnesses — or write the whole thing by hand and sign it, with no witnesses needed. Marriage does not cancel it; divorce cancels gifts to your ex.',
          kid: 'A will says who gets your things. Sign it while 2 people watch, or write every word of it by your own hand.',
          law: [
            'You must be 18 or over, with exceptions (for example, if you are married or in an adult interdependent relationship).',
            'Formal will: in writing, signed by you in front of 2 witnesses who are both present at the same time, who then sign in your presence.',
            'Holograph will: written entirely in your own handwriting and signed by you. No witnesses are needed.',
            'Since 1 February 2012, getting married does not revoke a will. Divorce, or the end of an adult interdependent relationship, cancels gifts to the former partner unless a court finds you intended otherwise.'
          ],
          options: [
            'Review your will after marriage, divorce, children, or buying or selling property.',
            'A gift to a witness (or their spouse or partner) is void, with exceptions — for example if two other people also witnessed it, or the court allows it. Simplest: use witnesses who inherit nothing.',
            'If someone dies without a will, Part 3 of the Wills and Succession Act decides who inherits.'
          ],
          mistake: 'Assuming the Hong Kong rule applies: in Alberta, marrying does not cancel your old will — so a will written before the wedding keeps working as written, and may not provide for your new spouse unless you update it.',
          advanced: [
            'Wills and Succession Act, s. 13 — age; s. 15 — formal will; s. 16 — holograph will; s. 21 — gifts to witnesses; s. 23(2) — marriage does not revoke; s. 25 — effect of divorce or end of relationship; Part 3 (s. 59) — intestacy.'
          ]
        },
        zh: {
          oneLine: '喺兩個見證人面前簽 — 或者全份親手寫再簽名，唔使見證人。結婚唔會令遺囑失效；離婚會取消俾前度嘅遺贈。',
          kid: '遺囑寫明你啲嘢留俾邊個。喺 2 個見證人面前簽，或者全份由你親手寫。',
          law: [
            '要年滿 18 歲，有例外（例如已婚或處於 adult interdependent relationship）。',
            '正式遺囑：書面，由你喺兩個同時在場嘅見證人面前簽署，見證人再喺你面前簽。',
            '親筆遺囑（holograph will）：全份由你親手寫並簽名，唔使見證人。',
            '2012 年 2 月 1 日起，結婚唔會撤銷遺囑。離婚，或者 adult interdependent relationship 完結，會取消俾前伴侶嘅遺贈，除非法院認定你另有意願。'
          ],
          options: [
            '結婚、離婚、生仔、買賣物業之後，重新檢視遺囑。',
            '俾見證人（或其配偶／伴侶）嘅遺贈無效，但有例外 — 例如另外仲有兩個人見證，或者法院准許。最簡單：揀唔會繼承任何嘢嘅人做見證。',
            '冇遺囑而過身，由 Wills and Succession Act 第 3 部決定邊個繼承。'
          ],
          mistake: '以為香港規則一樣適用：喺 Alberta，結婚唔會令舊遺囑失效 — 舊遺囑照舊生效，唔更新嘅話，未必有照顧到新配偶。',
          advanced: [
            'Wills and Succession Act 第 13 條 — 年齡；第 15 條 — 正式遺囑；第 16 條 — 親筆遺囑；第 21 條 — 俾見證人嘅遺贈；第 23(2) 條 — 結婚不撤銷；第 25 條 — 離婚或關係完結嘅效果；第 3 部（第 59 條）— 無遺囑繼承。'
          ]
        },
        sources: [
          { url: 'https://www.alberta.ca/wills-in-alberta', en: 'Alberta.ca — wills in Alberta', zh: 'Alberta 政府 — Alberta 嘅遺囑' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/W12P2.pdf', en: 'Wills and Succession Act (full text)', zh: 'Wills and Succession Act（全文）' }
        ]
      },
      // ---------------------------------------------------------------- death (pack 2, 2026-12-08)
      {
        id: 'hk-death', situation: 'death', place: 'hk', checked: '2026-12-08',
        reviews: [
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/death_registration",
              "https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/FAQ/value_not_exceeding_50000",
              "https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/FAQ/avoid_intermeddling_of_estate",
              "https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/FAQ/time_limit_to_apply_for_grant_of_probate_or_letters_of_administration",
              "https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/abolition_of_estate_duty",
              "https://www.judiciary.hk/en/court_services_facilities/probate.html"
            ],
            "what": {
              "en": "Death from natural causes registered within 14 days; no estate duty for deaths on or after 11 February 2006; money-only estates up to HK$50,000 via a Home Affairs confirmation notice; estates up to HK$150,000 of cash, sole-name bank money and/or MPF administered summarily by the Official Administrator; no time limit for a grant; dealing with the estate without authority (intermeddling) is an offence, with a 12-month window.",
              "zh": "自然死亡 14 日內登記；2006 年 2 月 11 日或之後離世冇遺產稅；HK$50,000 或以下、全部係錢嘅遺產可向民政事務總署申請確認通知書；HK$150,000 或以下、只有現金、死者獨名銀行戶口及／或強積金嘅遺產，由遺產管理官簡易管理；申請承辦書冇時限；未經授權處理遺產（干預遺產）屬違法，有 12 個月期限。"
            },
            "fixed": {
              "en": "Summary administration of estates up to HK$150,000 is done by the Official Administrator (Judiciary page), not the Public Application Section, which helps with simple grant applications.",
              "zh": "HK$150,000 或以下遺產嘅簡易管理由遺產管理官負責（司法機構頁面），唔係公眾申請科；公眾申請科係協助簡單嘅承辦書申請。"
            },
            "gaps": {
              "en": "Cap. 174, Cap. 10 and Cap. 73 are cited at ordinance level from the CLIC and Judiciary pages; their section numbers were not read in the ordinance text. Fees and the Official Administrator's commission are not shown on the card.",
              "zh": "第 174 章、第 10 章同第 73 章只按社區法網及司法機構頁面引用到條例層面；未喺條例原文逐條核對條號。卡上冇列收費同遺產管理官佣金。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Register the death within 14 days, then do not touch the money or property until you have the right papers — for a small estate, the government can help you do it without a lawyer.',
          kid: 'When someone in the family dies, tell the government within 14 days. Do not use their money until you are allowed to.',
          law: [
            'A death from natural causes must be registered within 14 days, usually by a close relative. You need the death certificate for almost everything that follows.',
            'There is no estate duty (inheritance tax) for deaths on or after 11 February 2006.',
            'To deal with the estate you normally need a grant from the Probate Registry: probate if there is a will, letters of administration if there is not. There is no deadline to apply.',
            'Dealing with the estate without that authority — “intermeddling” — is an offence if you do not apply within 12 months of the death, or keep dealing with it after 12 months without a grant.'
          ],
          options: [
            'Estate up to HK$50,000 and all money: apply to the Home Affairs Department for a confirmation notice; banks may then release the money without a grant.',
            'Estate up to HK$150,000 of cash, bank money in the deceased’s sole name and/or MPF: the Official Administrator can administer it summarily — no lawyer needed.',
            'Bigger or more complicated estate (property, a business, a dispute): the Probate Registry’s Public Application Section helps with simple cases; otherwise speak to a solicitor.',
            'No will? The Intestates’ Estates Ordinance decides who inherits — see the “make a will” card.'
          ],
          mistake: 'Paying bills or moving the deceased’s money “to keep things tidy” and never applying for authority. If no application is made within 12 months, that is the offence of intermeddling: a fine of HK$10,000 plus the value of what you handled.',
          advanced: [
            'Births and Deaths Registration Ordinance (Cap. 174) — duty to register a death; offence for failing to.',
            'Probate and Administration Ordinance (Cap. 10) — grants, summary administration by the Official Administrator, and the intermeddling offence.',
            'Intestates’ Estates Ordinance (Cap. 73) — who inherits when there is no will.'
          ]
        },
        zh: {
          oneLine: '14 日內登記死亡，未攞到正式文件之前唔好郁死者嘅錢同財產 — 細額遺產，政府可以幫你辦，唔使請律師。',
          kid: '屋企人過身，14 日內要登記。未有正式文件之前，唔好用佢啲錢。',
          law: [
            '自然死亡要喺 14 日內登記，通常由近親辦。之後差唔多每件事都要用死亡證。',
            '2006 年 2 月 11 日或之後離世，冇遺產稅。',
            '處理遺產通常要高等法院遺產承辦處發出承辦書：有遺囑係「遺囑認證」，冇遺囑係「遺產管理書」。申請冇限期。',
            '未有授權就處理遺產（「干預遺產」），如果死者離世 12 個月內冇申請，或者過咗 12 個月仲未有承辦書照樣處理，就屬違法。'
          ],
          options: [
            '遺產 HK$50,000 或以下而全部係錢：向民政事務總署申請確認通知書；銀行可以據此放款，唔使承辦書。',
            '遺產 HK$150,000 或以下，只有現金、死者獨名銀行戶口及／或強積金：遺產管理官可以簡易管理 — 唔使請律師。',
            '遺產較大或複雜（物業、生意、有爭議）：遺產承辦處公眾申請科會協助簡單個案；否則搵律師。',
            '冇遺囑？由《無遺囑者遺產條例》決定邊個繼承 — 睇「立遺囑」嗰張卡。'
          ],
          mistake: '「幫手執拾」交死者嘅單、轉走佢啲錢，但一直冇申請授權。12 個月內冇申請，就係干預遺產罪：罰款 HK$10,000 加你處理過嘅財產價值。',
          advanced: [
            '《生死登記條例》（第 174 章）— 登記死亡嘅責任；唔登記屬違法。',
            '《遺囑認證及遺產管理條例》（第 10 章）— 承辦書、遺產管理官簡易管理、干預遺產罪行。',
            '《無遺囑者遺產條例》（第 73 章）— 冇遺囑時邊個繼承。'
          ]
        },
        sources: [
          { url: 'https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/death_registration', en: 'CLIC (HKU) — death registration', zh: '社區法網（港大）— 死亡登記' },
          { url: 'https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/FAQ/value_not_exceeding_50000', en: 'CLIC — estates up to HK$50,000', zh: '社區法網 — HK$50,000 或以下嘅遺產' },
          { url: 'https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/FAQ/avoid_intermeddling_of_estate', en: 'CLIC — intermeddling', zh: '社區法網 — 干預遺產' },
          { url: 'https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/FAQ/time_limit_to_apply_for_grant_of_probate_or_letters_of_administration', en: 'CLIC — time limit for a grant', zh: '社區法網 — 申請承辦書嘅時限' },
          { url: 'https://www.clic.org.hk/en/topics/probate/grant_of_probate_vs_grant_of_letters_of_administration/abolition_of_estate_duty', en: 'CLIC — abolition of estate duty', zh: '社區法網 — 取消遺產稅' },
          { url: 'https://www.judiciary.hk/en/court_services_facilities/probate.html', en: 'Judiciary — Probate Registry and Official Administrator', zh: '司法機構 — 遺產承辦處及遺產管理官' }
        ],
        related: [
          { href: '#hk-will', en: 'Make a will (Hong Kong) — and who inherits when there is none', zh: '立遺囑（香港）— 同埋冇遺囑時邊個繼承' },
          { href: 'https://openhealth.dawnstudio.app/#hall-si', en: 'OpenHealth — end of life: palliative care and advance directives', zh: 'OpenHealth — 死：紓緩治療同預設醫療指示' }
        ]
      },
      {
        id: 'ab-death', situation: 'death', place: 'ab', checked: '2026-12-08',
        reviews: [
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.alberta.ca/register-death",
              "https://www.alberta.ca/deceased-persons-estates",
              "https://www.alberta.ca/surrogate-applications-non-contentious-matters",
              "https://kings-printer.alberta.ca/documents/Acts/E12P5.pdf",
              "https://kings-printer.alberta.ca/documents/Acts/W12P2.pdf"
            ],
            "what": {
              "en": "Death registration (usually done by the funeral home; free within one year); no will registry; grants of probate and administration through the Court of King's Bench (Surrogate Digital Service or GA forms); property outside the estate (joint ownership, beneficiary designations); Estate Administration Act s. 5(1) duties and s. 7(1) core tasks; Wills and Succession Act s. 60 and s. 61(1) intestacy shares for a spouse or adult interdependent partner.",
              "zh": "死亡登記（通常由殯儀館辦；一年內免費）；Alberta 冇遺囑登記冊；經 Court of King's Bench 申請遺囑認證或遺產管理（Surrogate Digital Service 或 GA 表格）；遺產以外嘅財產（聯名、指定受益人）；Estate Administration Act s. 5(1) 責任同 s. 7(1) 核心工作；Wills and Succession Act s. 60 同 s. 61(1) 無遺囑時配偶或 adult interdependent partner 嘅份額。"
            },
            "gaps": {
              "en": "Court filing fees and the prescribed amount in s. 61(1)(b) are not shown on the card (they change by regulation). Family maintenance claims (Wills and Succession Act Part 5) are not covered yet.",
              "zh": "卡上冇列法院收費同 s. 61(1)(b) 嘅訂明金額（會隨規例改）。家屬贍養申索（Wills and Succession Act 第 5 部）暫未涵蓋。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'The funeral home usually registers the death; then whoever the will names — or a family member if there is none — may need a court grant before handling the estate, and must act honestly and distribute it as soon as practicable.',
          kid: 'When someone dies, the funeral home usually tells the government. The person in charge of their things must be honest.',
          law: [
            'Every death in Alberta must be registered. The Registration of Death form is usually completed at the funeral home, which registers it. It is free within one year.',
            'A personal representative (the executor, or an administrator if there is no will) must act honestly and in good faith, follow the will, take the care a prudent person would, and distribute the estate as soon as practicable.',
            'Their core tasks: find the assets and debts, manage the estate, pay the debts, then distribute and account for it.',
            'No will: if all the children are also the surviving spouse’s or adult interdependent partner’s, that partner inherits everything; if there are children from another relationship, the partner gets the greater of a set amount or half, and the children share the rest.'
          ],
          options: [
            'Look for the will — Alberta has no will registry. Check a safe, a safety deposit box, or the deceased’s lawyer.',
            'Not everything goes through the estate: jointly owned property and accounts with a named beneficiary pass directly.',
            'Apply for a grant of probate (with a will) or administration (without) to the Court of King’s Bench — online through the Surrogate Digital Service, or on paper with the GA forms.',
            'Real estate, investments, a company or a family dispute: speak to a lawyer. The Public Trustee does not give legal advice.'
          ],
          mistake: 'Handing out money or belongings before you know what the estate owns and owes. Identifying the debts and paying them comes before distribution — it is part of the personal representative’s legal job.',
          advanced: [
            'Estate Administration Act, s. 5(1) — duties of a personal representative; s. 7(1) — core tasks.',
            'Wills and Succession Act, s. 60 — spouse or partner and no descendants; s. 61(1) — spouse or partner and descendants.',
            'Surrogate Rules (Alberta Rules of Court) — grant applications to the Court of King’s Bench.'
          ]
        },
        zh: {
          oneLine: '通常由殯儀館登記死亡；之後遺囑指定嘅人 — 冇遺囑就由家人 — 處理遺產前可能要先攞法院授權，而且要誠實辦事、盡快分配。',
          kid: '有人過身，通常由殯儀館登記。負責處理遺產嘅人，一定要誠實。',
          law: [
            'Alberta 每宗死亡都要登記。死亡登記表通常喺殯儀館填，由殯儀館登記。一年內登記免費。',
            '遺產代理人（遺囑執行人，冇遺囑就係遺產管理人）要誠實、真誠行事，跟遺囑辦，用審慎嘅人應有嘅謹慎，並喺切實可行範圍內盡快分配遺產。',
            '核心工作：搵出資產同債務、管理遺產、還債，然後分配同交代帳目。',
            '冇遺囑：如果所有子女都係在生配偶或 adult interdependent partner 所生，嗰位伴侶繼承全部；如果有其他關係所生嘅子女，伴侶攞訂明金額或一半（以較多者為準），其餘由子女分。'
          ],
          options: [
            '搵遺囑 — Alberta 冇遺囑登記冊。睇吓夾萬、銀行保險箱，或者問死者嘅律師。',
            '唔係所有嘢都經遺產：聯名財產同有指定受益人嘅戶口會直接轉移。',
            '向 Court of King’s Bench 申請遺囑認證（有遺囑）或遺產管理（冇遺囑）— 網上用 Surrogate Digital Service，或者用 GA 紙本表格。',
            '涉及物業、投資、公司或家人爭議：搵律師。Public Trustee 唔提供法律意見。'
          ],
          mistake: '未清楚遺產有咩、欠咩，就先分錢或者分遺物。搵出債務並清還，係分配之前嘅事 — 呢個係遺產代理人嘅法定責任。',
          advanced: [
            'Estate Administration Act 第 5(1) 條 — 遺產代理人嘅責任；第 7(1) 條 — 核心工作。',
            'Wills and Succession Act 第 60 條 — 有配偶或伴侶、冇後嗣；第 61(1) 條 — 有配偶或伴侶及後嗣。',
            'Surrogate Rules（Alberta Rules of Court）— 向 Court of King’s Bench 申請授權。'
          ]
        },
        sources: [
          { url: 'https://www.alberta.ca/register-death', en: 'Alberta.ca — register a death', zh: 'Alberta 政府 — 登記死亡' },
          { url: 'https://www.alberta.ca/deceased-persons-estates', en: 'Alberta.ca — deceased persons’ estates', zh: 'Alberta 政府 — 死者遺產' },
          { url: 'https://www.alberta.ca/surrogate-applications-non-contentious-matters', en: 'Alberta.ca — surrogate (probate) applications', zh: 'Alberta 政府 — 遺產承辦申請' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/E12P5.pdf', en: 'Estate Administration Act (full text)', zh: 'Estate Administration Act（全文）' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/W12P2.pdf', en: 'Wills and Succession Act (full text)', zh: 'Wills and Succession Act（全文）' }
        ],
        related: [
          { href: '#ab-will', en: 'Make a will (Alberta)', zh: '立遺囑（Alberta）' },
          { href: 'https://openhealth.dawnstudio.app/#hall-si', en: 'OpenHealth — end of life: palliative care and advance directives', zh: 'OpenHealth — 死：紓緩治療同預設醫療指示' }
        ]
      },
      // ---------------------------------------------------------------- police (pack 2, 2026-12-08)
      {
        id: 'hk-police', situation: 'police', place: 'hk', checked: '2026-12-09',
        reviews: [
          {
            "date": "2026-12-09",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.hklii.hk/en/legis/ord/232",
              "https://www.hklii.hk/en/legis/ord/115",
              "https://www.hklii.hk/en/legis/ord/383",
              "https://www.hklii.hk/en/legis/ord/221",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/powers_to_stop_search_detain/police_questioning",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/powers_of_arrest/my_rights",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/detain_inside_station",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/rights_under_detention",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/max_period_of_detention",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/lawyer"
            ],
            "what": {
              "en": "Sections read in HKLII's dated consolidated text — HKLII versions: Cap. 232 of 2025-08-24, Cap. 115 of 2025-08-24, Cap. 383 of 2017-02-15, Cap. 221 of 2026-05-14. Police Force Ordinance s. 54 (stop a person acting suspiciously, demand proof of identity, detain them a reasonable time while enquiring), s. 50 (arrest without warrant on reasonable suspicion) and s. 52(1) (a person kept in custody is brought before a magistrate as soon as practicable); Immigration Ordinance ss. 17B and 17C (what proof of identity is; carry it and produce it to police from age 15); Bill of Rights Ordinance s. 8, Article 11(2)(g) (once charged, no one may be compelled to testify against themselves or confess guilt); Criminal Procedure Ordinance s. 101A (only reasonable force in an arrest). The six CLIC pages were re-read: every fact in the law and options lines still matches them.",
              "zh": "喺 HKLII 有日期嘅綜合文本逐條讀 — HKLII 版本：第 232 章 2025-08-24、第 115 章 2025-08-24、第 383 章 2017-02-15、第 221 章 2026-05-14。《警隊條例》第 54 條（截停行為可疑嘅人、要求出示身分證明文件、為查問合理時間內扣留）、第 50 條（有合理懷疑可無手令拘捕）、第 52(1) 條（被扣留嘅人須在切實可行範圍內盡快帶見裁判官）；《入境條例》第 17B、17C 條（乜嘢算身分證明文件；年滿 15 歲要隨身攜帶，警察要求時出示）；《香港人權法案條例》第 8 條《人權法案》第十一條(二)(庚)項（被控之後，不得被強迫自證其罪或認罪）；《刑事訴訟程序條例》第 101A 條（拘捕只可用合理武力）。六頁社區法網重新讀過：法律同選項每一點仍然相符。"
            },
            "fixed": {
              "en": "Custody: the card said you must generally be seen by a magistrate within 48 hours. The Ordinance (s. 52(1)) says as soon as practicable; 48 hours is CLIC's general guide, and the Ordinance names 48 hours only for deportation warrants. The law line now says both. The provisions now cite sections, and add the Immigration Ordinance (Cap. 115), the source of the age-15 identity rule.",
              "zh": "羈留：卡上原本話一般 48 小時內要帶見裁判官。條例（第 52(1) 條）講嘅係「在切實可行範圍內盡快」；48 小時係社區法網嘅一般說法，條例只喺遞解離境手令嘅情況提到 48 小時。法律一欄而家兩樣都講。真正條文而家引到條號，並加入《入境條例》（第 115 章）— 15 歲身分證明規定嘅出處。"
            },
            "gaps": {
              "en": "The sections were read in HKLII's consolidation of each ordinance (the versions above), not the verified copy on e-Legislation (elegislation.gov.hk does not answer scripts). The Notice to Persons in Custody, the list of solicitors, video-recorded interviews and the record of interview rest on CLIC and police practice, not an ordinance section read here. The driver's duty (Road Traffic Ordinance) is cited from CLIC only. Legal fees for a private criminal lawyer are not shown — no official source states them.",
              "zh": "條文係喺 HKLII 嘅綜合文本讀（版本如上），唔係電子版香港法例嘅經核證版本（elegislation.gov.hk 唔回應程式讀取）。《被羈留人士通知書》、律師名單、錄影會面同會面紀錄，根據係社區法網同警方做法，唔係今次讀過嘅條例條文。司機嘅責任（《道路交通條例》）只按社區法網引用。私人刑事律師收費冇列 — 冇官方來源列明。"
            }
          },
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/powers_to_stop_search_detain/police_questioning",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/powers_of_arrest/my_rights",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/detain_inside_station",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/rights_under_detention",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/max_period_of_detention",
              "https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/lawyer"
            ],
            "what": {
              "en": "Stop, identity checks and the right to silence (and the driver's duty to give name, address and licence); rights on arrest (told the reason, the caution); no duty to go to a station when only asked to assist; Notice to Persons in Custody (tell a relative, consult a lawyer, bail, lawyer present at questioning); brought before a magistrate generally within 48 hours; list of solicitors on request; free legal help only after charge (Duty Lawyer Service, Legal Aid).",
              "zh": "截查、出示身份證明同緘默權（以及司機要報姓名、地址同車牌號碼嘅責任）；被捕時嘅權利（被告知原因、警誡）；只係被邀協助調查時冇責任去警署；《被羈留人士通知書》（通知親友、諮詢律師、保釋、問話時律師在場）；一般 48 小時內帶見裁判官；可要求律師名單；免費法律協助要被落案起訴後先有（當值律師服務、法律援助）。"
            },
            "gaps": {
              "en": "Cap. 232, Cap. 383 and Cap. 221 are cited at ordinance level from the CLIC pages; their section numbers were not read in the ordinance text. Legal fees for a private criminal lawyer are not shown — no official source states them.",
              "zh": "第 232 章、第 383 章同第 221 章只按社區法網頁面引用到條例層面；未喺條例原文逐條核對條號。私人刑事律師收費冇列 — 冇官方來源列明。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'You have the right to stay silent and to ask for a lawyer before you answer — use both. Unless you are arrested, you do not have to go to the police station.',
          kid: 'You do not have to answer police questions. You can say: “I want to speak to a lawyer first.”',
          law: [
            'Police may stop someone acting suspiciously and ask for proof of identity; residents aged 15 or over must produce it when asked. A driver must give their name, address and licence number.',
            'Beyond that, you have the right to silence: you may refuse to answer questions. If the police only ask you to “assist” at the station, you do not have to go, and you may leave at any time.',
            'On arrest, you must be told why. Police caution you: you are not obliged to say anything, but what you say may be given in evidence.',
            'In custody you may ask that a relative or friend be told, consult a lawyer, have your lawyer present while you are questioned, and ask for bail. If you are kept in custody, you must be brought before a magistrate as soon as practicable — generally within 48 hours.'
          ],
          options: [
            'Say clearly: “I want to speak to a lawyer before I answer any questions.” Then stay polite and say nothing more.',
            'Ask the police for the list of solicitors — they must give it to you and let you phone one, unless that would seriously prejudice the investigation.',
            'Free help starts only after you are charged: the Duty Lawyer Service at the Magistrates’ Courts, and the Legal Aid Department for the District Court and above.',
            'You may refuse a video-recorded interview. If you do answer, the questions and answers are written down as a record of interview, and police must give you a copy at the end.'
          ],
          mistake: 'Going to the station “just to help” and explaining yourself without a lawyer. Anything you say can be written down and used in evidence — even if you have done nothing wrong.',
          advanced: [
            'Police Force Ordinance (Cap. 232): s. 54 — police may stop a person acting suspiciously, demand proof of identity, and detain them for a reasonable time while they enquire; s. 50 — arrest without a warrant on reasonable suspicion; s. 52(1) — a person kept in custody must be brought before a magistrate as soon as practicable.',
            'Immigration Ordinance (Cap. 115): ss. 17B and 17C — an identity card holder aged 15 or over must carry proof of identity and produce it to a police officer on demand.',
            'Hong Kong Bill of Rights Ordinance (Cap. 383): s. 8, Bill of Rights Article 11(2)(g) — a person charged with an offence may not be compelled to testify against themselves or to confess guilt.',
            'Criminal Procedure Ordinance (Cap. 221): s. 101A — only force that is reasonable in the circumstances may be used in making an arrest.'
          ]
        },
        zh: {
          oneLine: '你有權保持緘默，亦有權喺答問題之前要求見律師 — 兩樣都要用。未被拘捕，你唔使跟警察返警署。',
          kid: '你唔使答警察嘅問題。你可以講：「我想先見律師。」',
          law: [
            '警察可以截停行為可疑嘅人，要求出示身份證明；15 歲或以上嘅居民被要求時要出示。司機要報姓名、地址同駕駛執照號碼。',
            '除此之外，你有緘默權：可以拒絕回答問題。如果警察只係請你返警署「協助調查」，你冇責任去，亦可以隨時離開。',
            '被捕時，警察要話你知點解拘捕你，並作出警誡：你唔一定要講嘢，但你講嘅嘢可能會用作證供。',
            '被羈留期間，你可以要求通知親友、諮詢律師、問話時要律師在場，同埋要求保釋。如果繼續扣留你，須在切實可行範圍內盡快帶你見裁判官 — 一般喺 48 小時內。'
          ],
          options: [
            '清楚講：「我想答任何問題之前先見律師。」之後保持禮貌，唔好再講其他嘢。',
            '要求警察俾律師名單 — 佢哋要俾你，並讓你打電話搵律師，除非咁做會嚴重妨礙調查。',
            '免費協助要被落案起訴之後先有：裁判法院嘅當值律師服務，以及區域法院或以上嘅法律援助署。',
            '你可以拒絕錄影會面。如果你有答問題，問答會寫成會面紀錄，會面完結時警察要俾你一份副本。'
          ],
          mistake: '「只係幫手」咁跟警察返警署，冇律師就自己解釋。你講嘅任何嘢都可能被記錄並用作證供 — 就算你冇做錯事。',
          advanced: [
            '《警隊條例》（第 232 章）：第 54 條 — 警察可截停行為可疑嘅人、要求出示身分證明文件，並為查問扣留一段合理時間；第 50 條 — 有合理懷疑可無手令拘捕；第 52(1) 條 — 被扣留嘅人須在切實可行範圍內盡快帶見裁判官。',
            '《入境條例》（第 115 章）：第 17B、17C 條 — 年滿 15 歲嘅身份證持有人須隨身攜帶身分證明文件，警察要求時要出示。',
            '《香港人權法案條例》（第 383 章）：第 8 條《人權法案》第十一條(二)(庚)項 — 被控刑事罪嘅人不得被強迫自證其罪或認罪。',
            '《刑事訴訟程序條例》（第 221 章）：第 101A 條 — 拘捕時只可使用在當時情況下屬合理嘅武力。'
          ]
        },
        sources: [
          { url: 'https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/powers_to_stop_search_detain/police_questioning', en: 'CLIC (HKU) — stopping, questioning and the right to silence', zh: '社區法網（港大）— 截查、問話及緘默權' },
          { url: 'https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/powers_of_arrest/my_rights', en: 'CLIC — your rights on arrest', zh: '社區法網 — 被捕時嘅權利' },
          { url: 'https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/detain_inside_station', en: 'CLIC — asked to assist at a police station', zh: '社區法網 — 被邀返警署協助調查' },
          { url: 'https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/rights_under_detention', en: 'CLIC — rights in custody and at interview', zh: '社區法網 — 羈留及會面時嘅權利' },
          { url: 'https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/max_period_of_detention', en: 'CLIC — how long police may hold you', zh: '社區法網 — 警方可以扣留幾耐' },
          { url: 'https://www.clic.org.hk/en/topics/PoliceAndCriminalProcedure/police_powers/treatment_of_witnesses_and_detained_persons/lawyer', en: 'CLIC — finding a lawyer from the police station', zh: '社區法網 — 喺警署點搵律師' },
          { url: 'https://www.hklii.hk/en/legis/ord/232', en: 'HKLII — Police Force Ordinance (Cap. 232), consolidated text', zh: 'HKLII — 《警隊條例》（第 232 章）綜合文本' },
          { url: 'https://www.hklii.hk/en/legis/ord/115', en: 'HKLII — Immigration Ordinance (Cap. 115), consolidated text', zh: 'HKLII — 《入境條例》（第 115 章）綜合文本' },
          { url: 'https://www.hklii.hk/en/legis/ord/383', en: 'HKLII — Hong Kong Bill of Rights Ordinance (Cap. 383), consolidated text', zh: 'HKLII — 《香港人權法案條例》（第 383 章）綜合文本' },
          { url: 'https://www.hklii.hk/en/legis/ord/221', en: 'HKLII — Criminal Procedure Ordinance (Cap. 221), consolidated text', zh: 'HKLII — 《刑事訴訟程序條例》（第 221 章）綜合文本' }
        ]
      },
      {
        id: 'ab-police', situation: 'police', place: 'ab', checked: '2026-12-08',
        reviews: [
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://laws-lois.justice.gc.ca/eng/const/page-12.html",
              "https://laws-lois.justice.gc.ca/eng/acts/c-46/section-503.html",
              "https://www.legalaid.ab.ca/news/ask-a-lawyer-protecting-albertans-rights-at-police-stations-24-7/",
              "https://www.legalaid.ab.ca/news/laa-news/ask-a-lawyer-protecting-your-rights-while-in-police-custody/"
            ],
            "what": {
              "en": "Canadian Charter of Rights and Freedoms s. 7 (life, liberty, security of the person) and s. 10 (a) reasons and (b) counsel on arrest or detention, read in the official text; Criminal Code s. 503(1) — before a justice within 24 hours if one is available; Legal Aid Alberta's free 24/7 Brydges line for people just arrested or detained, and its advice not to make a statement before speaking to a lawyer.",
              "zh": "Canadian Charter of Rights and Freedoms s. 7（生命、自由、人身安全）同 s. 10 (a) 被告知原因、(b) 被捕或被拘留時聘請律師，已讀官方原文；Criminal Code s. 503(1) — 有太平紳士可見嘅話 24 小時內帶見；Legal Aid Alberta 為啱啱被捕或被拘留人士提供嘅免費 24/7 Brydges 熱線，以及「未同律師傾之前唔好落口供」嘅建議。"
            },
            "gaps": {
              "en": "The right to silence is stated from Legal Aid Alberta and the s. 7 guarantee; the Supreme Court cases that define its reach were not read. Whether a lawyer may sit in on the interview is not stated on this card — not verified. The Brydges phone number is not shown: police must give it to you.",
              "zh": "緘默權按 Legal Aid Alberta 同 s. 7 保障寫；界定其範圍嘅最高法院案例未讀。問話時律師可唔可以在場，呢張卡冇講 — 未核實。Brydges 熱線號碼冇列：警察有責任俾你。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'If you are arrested or detained, police must tell you why and that you can call a lawyer — a free one, 24/7. Call before you say anything.',
          kid: 'If police hold you, they must tell you why. Before you say anything, you can call a lawyer for free, any time.',
          law: [
            'On arrest or detention you have the right to be told promptly why, and to retain and instruct a lawyer without delay — and to be told of that right.',
            'You have the right to silence: you do not have to answer police questions, and anything you say can be used as evidence later.',
            'Police must bring you before a justice of the peace or judge within 24 hours if one is available, or as soon as possible if not.'
          ],
          options: [
            'Say: “I want to speak to a lawyer.” Police must give you the number for Legal Aid Alberta’s free Brydges line — staff lawyers answer 24 hours a day, every day — or a way to reach a lawyer of your choice.',
            'Talk to the lawyer in private before deciding whether to say anything. You can always make a statement later if you and your lawyer decide to.',
            'Once charged: free duty counsel is in court for your first appearance, and you can apply to Legal Aid Alberta for a lawyer.'
          ],
          mistake: 'Trying to explain yourself because you have done nothing wrong. Police are trained interviewers; what you say cannot be taken back, and it can be used against you even if you are innocent.',
          advanced: [
            'Canadian Charter of Rights and Freedoms, s. 7 — life, liberty and security of the person; s. 10 — on arrest or detention: (a) reasons, (b) a lawyer without delay, (c) habeas corpus.',
            'Criminal Code, s. 503(1) — taken before a justice within 24 hours when one is available.'
          ]
        },
        zh: {
          oneLine: '你被捕或被拘留，警察要話你知點解，同埋你可以打俾律師 — 有免費嘅，24 小時都有。講任何嘢之前先打。',
          kid: '警察扣留你，要話你知點解。講嘢之前，你可以免費打俾律師，幾時都得。',
          law: [
            '被捕或被拘留時，你有權即時知道原因，有權不受延誤聘請及指示律師 — 而且警察要話你知有呢個權利。',
            '你有緘默權：唔使答警察嘅問題，你講嘅任何嘢之後都可以用作證據。',
            '有太平紳士或法官可見嘅話，警察要喺 24 小時內帶你見；冇嘅話就盡快。'
          ],
          options: [
            '講：「我想同律師傾。」警察要俾你 Legal Aid Alberta 免費 Brydges 熱線嘅號碼 — 由職員律師每日 24 小時接聽 — 或者俾你方法聯絡你自己揀嘅律師。',
            '先私下同律師傾，再決定講唔講嘢。如果你同律師決定要，之後先落口供都得。',
            '被起訴之後：第一次上庭有免費當值律師，你亦可以向 Legal Aid Alberta 申請律師。'
          ],
          mistake: '覺得自己冇做錯就想解釋清楚。警察受過專業問話訓練；講咗出口就收唔返，就算你無辜都可能用嚟對付你。',
          advanced: [
            'Canadian Charter of Rights and Freedoms 第 7 條 — 生命、自由及人身安全；第 10 條 — 被捕或被拘留時：(a) 被告知原因、(b) 不受延誤聘請律師、(c) 人身保護令。',
            'Criminal Code 第 503(1) 條 — 有太平紳士可見時 24 小時內帶見。'
          ]
        },
        sources: [
          { url: 'https://laws-lois.justice.gc.ca/eng/const/page-12.html', en: 'Canadian Charter of Rights and Freedoms — official text', zh: 'Canadian Charter of Rights and Freedoms — 官方文本' },
          { url: 'https://laws-lois.justice.gc.ca/eng/acts/c-46/section-503.html', en: 'Criminal Code, s. 503 — official text', zh: 'Criminal Code 第 503 條 — 官方文本' },
          { url: 'https://www.legalaid.ab.ca/news/ask-a-lawyer-protecting-albertans-rights-at-police-stations-24-7/', en: 'Legal Aid Alberta — your rights at the police station, 24/7', zh: 'Legal Aid Alberta — 喺警署嘅權利（24/7）' },
          { url: 'https://www.legalaid.ab.ca/news/laa-news/ask-a-lawyer-protecting-your-rights-while-in-police-custody/', en: 'Legal Aid Alberta — the Brydges line', zh: 'Legal Aid Alberta — Brydges 熱線' }
        ]
      },
      // ---------------------------------------------------------------- marriage or divorce (pack 3)
      {
        id: 'hk-marriage', situation: 'marriage', place: 'hk', checked: '2026-12-09',
        reviews: [
          {
            "date": "2026-12-09",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.hklii.hk/en/legis/ord/181",
              "https://www.hklii.hk/en/legis/ord/179",
              "https://www.hklii.hk/en/legis/ord/192",
              "https://www.hklii.hk/en/legis/ord/30",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/marraige_and_cohabitant_issues/registration_and_celebration_of_marriage/procedures_for_marriage_registration",
              "https://www.clic.org.hk/en/topics/probate/revocation_of_wills",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/precondition/q2",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/proceduresAndGroundsForDivorce/q1",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/proceduresAndGroundsForDivorce/q2",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/generalDescriptionOnTheEffectsOfDivorce",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/precondition/q1"
            ],
            "what": {
              "en": "Sections read in HKLII's dated consolidated text — HKLII versions: Cap. 181 of 2019-09-19, Cap. 179 of 2022-02-15, Cap. 192 of 2025-08-24, Cap. 30 of 2024-08-18. Marriage Ordinance s. 6 (one party gives notice), s. 7 (the Registrar displays it), s. 9(1) (the certificate issues not less than 15 days and not more than 3 months after notice) and s. 21(4) (a registry or civil-celebrant marriage before 2 or more witnesses); Matrimonial Causes Ordinance s. 3 (domicile, 3 years' habitual residence or a substantial connection), s. 11 (the sole ground: irretrievable breakdown), s. 11A (the five facts), s. 11B (joint application: 1 year apart, or a joint notice given 1 year before), s. 12 (no petition in the first year except for exceptional hardship or depravity) and s. 15(5) (a decree is first nisi; not made absolute before 3 months unless a general order or the court fixes a shorter period); Matrimonial Proceedings and Property Ordinance s. 18 (no decree absolute until the court is satisfied about the children's arrangements); Wills Ordinance s. 14 (marriage revokes a will, unless made expecting that marriage) and s. 15 (on divorce, gifts to the former spouse lapse and their appointment as executor is treated as omitted, unless the will shows otherwise). The seven CLIC pages were re-read: every fact in the law and options lines still matches them.",
              "zh": "喺 HKLII 有日期嘅綜合文本逐條讀 — HKLII 版本：第 181 章 2019-09-19、第 179 章 2022-02-15、第 192 章 2025-08-24、第 30 章 2024-08-18。《婚姻條例》第 6 條（一方遞交通知書）、第 7 條（登記官展示）、第 9(1) 條（通知後不少於 15 日、不多於 3 個月發出證明書）、第 21(4) 條（婚姻登記處或婚姻監禮人主持嘅婚禮要有 2 名或以上證人）；《婚姻訴訟條例》第 3 條（住籍、3 年通常居住或實質聯繫）、第 11 條（唯一理由：婚姻破裂至無可挽回）、第 11A 條（五項事實）、第 11B 條（共同申請：分居 1 年，或 1 年前已交共同通知書）、第 12 條（結婚首年唔可以呈請，特殊困難或特殊惡劣行為除外）、第 15(5) 條（判令先係暫准；3 個月內唔可以轉為絕對，除非一般命令或法院定較短期間）；《婚姻法律程序與財產條例》第 18 條（法院滿意子女安排之前唔會頒絕對判令）；《遺囑條例》第 14 條（結婚撤銷遺囑，除非遺囑係預期該段婚姻而立）、第 15 條（離婚後，俾前配偶嘅贈與失效，委任佢做遺囑執行人亦當冇寫，除非遺囑另有意向）。七頁社區法網重新讀過：法律同選項每一點仍然相符。"
            },
            "fixed": {
              "en": "Divorce and a will: the card said only gifts to a former spouse fail. The Wills Ordinance (s. 15) also treats their appointment as executor as omitted, and both apply unless the will shows otherwise — the mistake line now says so. The provisions now cite sections, not only ordinances.",
              "zh": "離婚同遺囑：卡上原本話只係俾前配偶嘅贈與失效。《遺囑條例》（第 15 條）亦當委任前配偶做遺囑執行人冇寫，而兩樣都係遺囑另有意向就唔適用 — 常見錯誤一欄而家咁講。真正條文而家引到條號，唔再只引條例。"
            },
            "gaps": {
              "en": "The sections were read in HKLII's consolidation of each ordinance (the versions above), not the verified copy on e-Legislation (elegislation.gov.hk does not answer scripts). The 6 weeks before applying for the decree absolute comes from CLIC; s. 15(5) sets 3 months unless a general order fixes less, and that general order was not read. Financial provision under Cap. 192 is cited at ordinance level. Court fees, maintenance and how property is divided are not on this card.",
              "zh": "條文係喺 HKLII 嘅綜合文本讀（版本如上），唔係電子版香港法例嘅經核證版本（elegislation.gov.hk 唔回應程式讀取）。申請絕對判令前嘅 6 星期出自社區法網；第 15(5) 條定 3 個月，除非一般命令定較短期間，而嗰個一般命令今次未讀。第 192 章嘅經濟給養只引到條例層面。卡上冇列法院收費、贍養費同財產點分。"
            }
          },
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/marraige_and_cohabitant_issues/registration_and_celebration_of_marriage/procedures_for_marriage_registration",
              "https://www.clic.org.hk/en/topics/probate/revocation_of_wills",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/precondition/q2",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/proceduresAndGroundsForDivorce/q1",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/proceduresAndGroundsForDivorce/q2",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/generalDescriptionOnTheEffectsOfDivorce",
              "https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/precondition/q1"
            ],
            "what": {
              "en": "Marriage: notice of intended marriage shown for at least 15 clear days, ceremony within three months of the notice, two or more witnesses; a later marriage revokes an existing will unless it was made in contemplation of that marriage. Divorce: a Hong Kong court needs domicile, 3 years' habitual residence or a substantial connection; no petition within 1 year of the marriage except for exceptional hardship or depravity; the one ground is irretrievable breakdown, shown by adultery, behaviour, 1 year apart with consent, 2 years apart, or 1 year's desertion; a joint application needs 1 year apart or a joint notice given 1 year before; decree nisi, then decree absolute applied for 6 weeks later; divorce makes gifts to a former spouse in a will lapse; both parents keep parental responsibility; Free Legal Advice Scheme and Legal Aid.",
              "zh": "結婚：擬結婚通知書最少展示 15 個整日，通知日起三個月內舉行婚禮，最少兩名證人；婚後原有遺囑自動撤銷，除非遺囑係為該段婚姻而立。離婚：香港法院要有住籍、3 年通常居住或實質聯繫；結婚 1 年內不可呈請，除非特殊困難或特殊惡劣行為；唯一理由係婚姻破裂至無可挽回，以通姦、行為、同意下分居 1 年、分居 2 年或遺棄 1 年證明；共同申請要分居 1 年或 1 年前雙方已交通知書；先頒暫准判令，6 星期後申請絕對判令；離婚後遺囑內俾前配偶嘅贈與失效；父母雙方保留父母責任；免費法律諮詢計劃同法律援助。"
            },
            "gaps": {
              "en": "The Matrimonial Causes Ordinance (Cap. 179), Marriage Ordinance (Cap. 181), Matrimonial Proceedings and Property Ordinance (Cap. 192) and Wills Ordinance (Cap. 30) are cited at ordinance level from CLIC; their section numbers were not read in the ordinance text. Court fees, maintenance and how property is divided are not on this card.",
              "zh": "《婚姻訴訟條例》（第 179 章）、《婚姻條例》（第 181 章）、《婚姻法律程序與財產條例》（第 192 章）同《遺囑條例》（第 30 章）只按社區法網引用到條例層面；未喺條例原文逐條核對條號。卡上冇列法院收費、贍養費同財產點分。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Getting married cancels your existing will; getting divorced takes at least a year of marriage and a reason the court accepts — and you can apply together with your spouse.',
          kid: 'Getting married cancels an old will, so make a new one. A divorce usually cannot start in the first year of marriage.',
          law: [
            'To marry, one of you gives a notice of intended marriage to the Marriage Registry. After it has been shown for at least 15 clear days you may marry, within three months of the notice, in front of at least two witnesses.',
            'Marriage automatically revokes a will you made before it, unless the will was made with that marriage in mind.',
            'You cannot petition for divorce in the first year of marriage, except for exceptional hardship to you or exceptional depravity by your spouse. One of you must be domiciled in Hong Kong, have lived here for the 3 years before, or have a substantial connection with Hong Kong.',
            'The only ground is that the marriage has broken down irretrievably — shown by adultery, behaviour you cannot be expected to live with, 1 year apart if your spouse consents, 2 years apart without consent, or 1 year of desertion. A joint application needs 1 year apart, or a notice of intention you both signed a year earlier.',
            'The court first grants a decree nisi; 6 weeks later you can apply for the decree absolute, which ends the marriage. If there are children, the court must first be satisfied with the arrangements for them.'
          ],
          options: [
            'You both agree: make a joint application to the Family Court Registry (Wan Chai Law Courts) — no papers need to be served on each other.',
            'You cannot pay a lawyer: the Duty Lawyer Service runs a Free Legal Advice Scheme, and the Legal Aid Department may represent you. Registry staff explain procedure but cannot give advice.',
            'You disagree about children or money: get legal advice before you file — the court deals with custody, maintenance and property alongside the divorce.',
            'After marrying or divorcing, make a new will — see the will card.'
          ],
          mistake: 'Thinking divorce cancels your will the way marriage does. It does not: the will stands. Gifts to your former spouse fail and they can no longer be your executor, unless the will says otherwise — everything else in it still takes effect, so review it after a divorce.',
          advanced: [
            'Marriage Ordinance (Cap. 181): s. 6 — notice of intended marriage; s. 7 — the Registrar displays it; s. 9(1) — the certificate to marry issues not less than 15 days and not more than 3 months after the notice; s. 21(4) — a registry or civil-celebrant marriage takes place before 2 or more witnesses.',
            'Matrimonial Causes Ordinance (Cap. 179): s. 3 — jurisdiction (domicile, 3 years’ habitual residence, or a substantial connection); s. 12 — no petition in the first year of marriage, except with leave for exceptional hardship or depravity; s. 11 — the sole ground, irretrievable breakdown; s. 11A — the five facts; s. 11B — joint applications; s. 15(5) — every decree is first a decree nisi, made absolute not before 3 months unless a general order or the court fixes a shorter period.',
            'Matrimonial Proceedings and Property Ordinance (Cap. 192): s. 18 — no decree absolute until the court is satisfied about the arrangements for the children of the family; financial provision is in the same Ordinance.',
            'Wills Ordinance (Cap. 30): s. 14 — marriage revokes a will, unless it was made expecting that marriage; s. 15 — after divorce, gifts to the former spouse lapse and their appointment as executor is treated as omitted, unless the will shows otherwise.'
          ]
        },
        zh: {
          oneLine: '結婚會令你原有嘅遺囑作廢；離婚要結婚滿一年、有法院接受嘅理由 — 而且可以同配偶一齊申請。',
          kid: '結婚會令舊遺囑作廢，要立過份新嘅。結婚頭一年，通常唔可以申請離婚。',
          law: [
            '結婚：其中一方向婚姻登記處遞交擬結婚通知書。通知書展示最少 15 個整日之後先可以結婚，要喺通知日起三個月內，喺最少兩名證人面前舉行。',
            '結婚會自動撤銷婚前立嘅遺囑，除非嗰份遺囑係為呢段婚姻而立。',
            '結婚首一年內唔可以呈請離婚，除非你受特殊困難或者配偶有特殊惡劣行為。其中一方要以香港為住籍、之前 3 年通常居於香港，或者同香港有實質聯繫。',
            '唯一理由係婚姻已破裂至無可挽回 — 以通姦、令你無法合理地同佢一齊生活嘅行為、配偶同意下分居 1 年、不需同意分居 2 年，或者被遺棄 1 年證明。共同申請要分居 1 年，或者一年前雙方已簽署意向通知書。',
            '法院先頒暫准判令；6 星期後可以申請絕對判令，婚姻至此終止。有子女嘅話，法院要先滿意佢哋嘅安排。'
          ],
          options: [
            '雙方同意：向家事法庭登記處（灣仔法院）提交共同申請 — 唔使互相送達文件。',
            '請唔起律師：當值律師服務有免費法律諮詢計劃，法律援助署或者可以代表你。登記處職員會解釋程序，但唔可以俾法律意見。',
            '子女或錢銀談唔攏：入紙之前先搵法律意見 — 法院會同離婚一併處理管養、贍養費同財產。',
            '結婚或者離婚之後，重新立遺囑 — 睇「立遺囑」嗰張卡。'
          ],
          mistake: '以為離婚好似結婚咁會令遺囑作廢。唔會：遺囑仍然有效。俾前配偶嘅贈與失效，佢亦唔可以再做你嘅遺囑執行人，除非遺囑另有寫明 — 其他部分照樣生效，所以離婚後要重新睇過份遺囑。',
          advanced: [
            '《婚姻條例》（第 181 章）：第 6 條 — 擬結婚通知書；第 7 條 — 登記官展示通知書；第 9(1) 條 — 通知後不少於 15 日、不多於 3 個月發出結婚證明書；第 21(4) 條 — 婚姻登記處或婚姻監禮人主持嘅婚禮要有 2 名或以上證人。',
            '《婚姻訴訟條例》（第 179 章）：第 3 條 — 司法管轄權（住籍、3 年通常居住或實質聯繫）；第 12 條 — 結婚首年唔可以呈請，除非因特殊困難或特殊惡劣行為獲准；第 11 條 — 唯一理由：婚姻破裂至無可挽回；第 11A 條 — 五項事實；第 11B 條 — 共同申請；第 15(5) 條 — 判令先係暫准判令，3 個月內唔可以轉為絕對，除非一般命令或法院定較短期間。',
            '《婚姻法律程序與財產條例》（第 192 章）：第 18 條 — 法院滿意家庭子女嘅安排之前，唔會頒絕對判令；經濟給養亦喺同一條例。',
            '《遺囑條例》（第 30 章）：第 14 條 — 結婚撤銷遺囑，除非遺囑係預期該段婚姻而立；第 15 條 — 離婚後，俾前配偶嘅贈與失效，委任佢做遺囑執行人亦當冇寫，除非遺囑另有意向。'
          ]
        },
        sources: [
          { url: 'https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/marraige_and_cohabitant_issues/registration_and_celebration_of_marriage/procedures_for_marriage_registration', en: 'CLIC (HKU) — marriage registration', zh: '社區法網（港大）— 婚姻登記程序' },
          { url: 'https://www.clic.org.hk/en/topics/probate/revocation_of_wills', en: 'CLIC — how marriage and divorce affect a will', zh: '社區法網 — 結婚及離婚對遺囑嘅影響' },
          { url: 'https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/precondition/q2', en: 'CLIC — who can divorce in Hong Kong; the one-year rule', zh: '社區法網 — 邊個可以喺香港離婚；一年規定' },
          { url: 'https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/proceduresAndGroundsForDivorce/q1', en: 'CLIC — grounds for divorce', zh: '社區法網 — 離婚理由' },
          { url: 'https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/proceduresAndGroundsForDivorce/q2', en: 'CLIC — how to apply, step by step', zh: '社區法網 — 申請離婚嘅步驟' },
          { url: 'https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/generalDescriptionOnTheEffectsOfDivorce', en: 'CLIC — what divorce changes', zh: '社區法網 — 離婚嘅法律後果' },
          { url: 'https://www.clic.org.hk/en/topics/familyMatrimonialAndCohabitation/divorce/precondition/q1', en: 'CLIC — free legal advice and legal aid in divorce', zh: '社區法網 — 離婚嘅免費法律諮詢及法律援助' },
          { url: 'https://www.hklii.hk/en/legis/ord/181', en: 'HKLII — Marriage Ordinance (Cap. 181), consolidated text', zh: 'HKLII — 《婚姻條例》（第 181 章）綜合文本' },
          { url: 'https://www.hklii.hk/en/legis/ord/179', en: 'HKLII — Matrimonial Causes Ordinance (Cap. 179), consolidated text', zh: 'HKLII — 《婚姻訴訟條例》（第 179 章）綜合文本' },
          { url: 'https://www.hklii.hk/en/legis/ord/192', en: 'HKLII — Matrimonial Proceedings and Property Ordinance (Cap. 192), consolidated text', zh: 'HKLII — 《婚姻法律程序與財產條例》（第 192 章）綜合文本' },
          { url: 'https://www.hklii.hk/en/legis/ord/30', en: 'HKLII — Wills Ordinance (Cap. 30), consolidated text', zh: 'HKLII — 《遺囑條例》（第 30 章）綜合文本' }
        ],
        related: [
          { href: '#hk-will', en: 'Make a will (Hong Kong) — marriage cancels the one you have', zh: '立遺囑（香港）— 結婚會令原有遺囑作廢' }
        ]
      },
      {
        id: 'ab-marriage', situation: 'marriage', place: 'ab', checked: '2026-12-08',
        reviews: [
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.alberta.ca/getting-married",
              "https://family.cplea.ca/article/get-a-divorce/",
              "https://laws-lois.justice.gc.ca/eng/acts/d-3.4/section-3.html",
              "https://laws-lois.justice.gc.ca/eng/acts/d-3.4/section-8.html",
              "https://kings-printer.alberta.ca/documents/Acts/F04P7.pdf",
              "https://www.alberta.ca/divorce-separation-annulment"
            ],
            "what": {
              "en": "Marriage: a valid Alberta marriage licence, two adult witnesses present with the officiant, registration sent to Vital Statistics within 48 hours. Divorce Act (official text, read): s. 3(1) one spouse habitually resident in the province for at least one year before starting; s. 8 the only ground is breakdown of the marriage — one year separate and apart before the court decides, adultery, or cruelty; up to 90 days of living together to try to reconcile does not interrupt the year. Family Property Act (official text, current as of 2022-11-16, read): s. 6 a claim to divide property may be started up to 2 years after the divorce judgment; s. 7(4) property acquired during the marriage is divided equally unless that would not be just and equitable. CPLEA: you may file at any time after separating; the court will not grant the divorce until support and parenting are dealt with; joint, uncontested and contested routes.",
              "zh": "結婚：有效嘅 Alberta 結婚許可證、兩名成年證人同主婚人在場、48 小時內將登記送交 Vital Statistics。Divorce Act（已讀官方原文）：s. 3(1) 其中一方開始程序前已慣常居於該省最少一年；s. 8 唯一理由係婚姻破裂 — 法院裁決前已分開生活一年、通姦或虐待；為和好而同住合共不超過 90 日唔會中斷嗰一年。Family Property Act（已讀官方原文，2022-11-16 版本）：s. 6 分財產申索最遲可喺離婚判決後 2 年內提出；s. 7(4) 婚姻期間取得嘅財產平分，除非咁做唔公正合理。CPLEA：分開後隨時可以入紙；撫養費同子女安排未處理好，法院唔會批准離婚；共同、無爭議、有爭議三種途徑。"
            },
            "gaps": {
              "en": "Court fees and the federal child support amounts are not on this card. The Wills and Succession Act points (marriage does not revoke a will; divorce cancels gifts to the ex) were read for the will card, not re-read here. Adult interdependent partners (common-law) are only mentioned, not covered.",
              "zh": "卡上冇列法院收費同聯邦子女撫養費金額。Wills and Succession Act 嘅要點（結婚唔撤銷遺囑；離婚取消俾前配偶嘅贈與）係為立遺囑卡讀過，今次冇重讀。成年相互依存伴侶（同居）只提及，未有詳述。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'You can file for divorce as soon as you separate, but the court grants it only after a year apart — and you have just 2 years after the divorce to claim your share of the property.',
          kid: 'A court gives a divorce after a year of living apart. After the divorce, you have 2 years to ask for your share of things.',
          law: [
            'To marry you need a valid Alberta marriage licence, and two adult witnesses must be there with the officiant. The officiant sends the registration to Vital Statistics within 48 hours.',
            'Divorce is federal law (the Divorce Act). An Alberta court can hear it if you or your spouse has lived in Alberta for at least a year before you start.',
            'The only ground is breakdown of the marriage: living separate and apart for at least a year by the time the court decides, or adultery, or cruelty. Moving back in for up to 90 days to try to reconcile does not restart the year.',
            'Property either of you gained during the marriage is divided equally, unless a court finds that would not be just and equitable.',
            'The court will not grant the divorce until child support, spousal support and parenting are dealt with.'
          ],
          options: [
            'You agree on everything: file a joint divorce — usually no court appearance; a justice reviews the forms in their office.',
            'One of you files and the other agrees or does not respond: an uncontested divorce. If you disagree on support or parenting: a contested divorce — get legal advice.',
            'Try mediation or a separation agreement first: the divorce itself is often the easy part; support, parenting and property are the hard part.',
            'After a divorce, update your will — divorce cancels gifts to your ex, but not the rest of it (see the will card).'
          ],
          mistake: 'Waiting a year after separating before filing anything. You can file any time after you separate — and the clock to claim property runs out 2 years after the divorce judgment, so leaving it too long can cost you your share.',
          advanced: [
            'Divorce Act (Canada), s. 3(1) — one year’s habitual residence in the province; s. 8 — breakdown of marriage: one year apart, adultery or cruelty; 90 days’ reconciliation allowed.',
            'Family Property Act (Alberta), s. 6 — time limits: within 2 years after the divorce judgment; s. 7(4) — property acquired during the marriage divided equally unless unjust.',
            'Wills and Succession Act — marriage does not revoke a will; divorce cancels gifts to a former spouse (see the will card).'
          ]
        },
        zh: {
          oneLine: '分開之後即刻可以入紙離婚，但要分開滿一年法院先會批 — 而離婚判決後只有 2 年時間去申索你嗰份財產。',
          kid: '通常要分開住滿一年，法院先批離婚。離婚之後，你有 2 年時間追討你嗰份財產。',
          law: [
            '結婚要有有效嘅 Alberta 結婚許可證，兩名成年證人要同主婚人一齊在場。主婚人會喺 48 小時內將登記送交 Vital Statistics。',
            '離婚屬聯邦法律（Divorce Act）。你或者配偶開始程序之前已喺 Alberta 住滿最少一年，Alberta 法院先可以審理。',
            '唯一理由係婚姻破裂：到法院裁決時已分開生活最少一年，或者通姦，或者虐待。為咗嘗試和好而搬返埋一齊住，合共不超過 90 日，唔會令嗰一年重新計。',
            '婚姻期間任何一方取得嘅財產會平分，除非法院認為咁做唔公正合理。',
            '子女撫養費、配偶贍養費同子女安排未處理好，法院唔會批准離婚。'
          ],
          options: [
            '樣樣都談妥：提交共同離婚申請 — 通常唔使上庭，法官會喺辦公室審閱文件。',
            '一方入紙，另一方同意或者冇回應：屬無爭議離婚。撫養費或子女安排有分歧：屬有爭議離婚 — 先搵法律意見。',
            '可以先試調解或者訂立分居協議：離婚本身往往係最易嘅一步；撫養費、子女同財產先係難嘅部分。',
            '離婚後更新遺囑 — 離婚會取消俾前配偶嘅贈與，但其餘部分照樣有效（睇「立遺囑」嗰張卡）。'
          ],
          mistake: '以為要分開滿一年先可以入紙。分開之後隨時可以入紙 — 而申索財產嘅限期係離婚判決後 2 年，拖得太耐可能會失去你應得嗰份。',
          advanced: [
            'Divorce Act（加拿大）第 3(1) 條 — 喺該省慣常居住一年；第 8 條 — 婚姻破裂：分開一年、通姦或虐待；容許 90 日嘗試和好。',
            'Family Property Act（Alberta）第 6 條 — 時限：離婚判決後 2 年內；第 7(4) 條 — 婚姻期間取得嘅財產平分，除非唔公正。',
            'Wills and Succession Act — 結婚唔撤銷遺囑；離婚取消俾前配偶嘅贈與（睇「立遺囑」嗰張卡）。'
          ]
        },
        sources: [
          { url: 'https://www.alberta.ca/getting-married', en: 'Alberta.ca — getting married', zh: 'Alberta 政府 — 結婚' },
          { url: 'https://family.cplea.ca/article/get-a-divorce/', en: 'CPLEA — get a divorce in Alberta', zh: 'CPLEA — 喺 Alberta 離婚' },
          { url: 'https://laws-lois.justice.gc.ca/eng/acts/d-3.4/section-3.html', en: 'Divorce Act, s. 3 (official text)', zh: 'Divorce Act 第 3 條（官方原文）' },
          { url: 'https://laws-lois.justice.gc.ca/eng/acts/d-3.4/section-8.html', en: 'Divorce Act, s. 8 (official text)', zh: 'Divorce Act 第 8 條（官方原文）' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/F04P7.pdf', en: 'Family Property Act (full text)', zh: 'Family Property Act（全文）' },
          { url: 'https://www.alberta.ca/divorce-separation-annulment', en: 'Alberta.ca — divorce, separation and annulment', zh: 'Alberta 政府 — 離婚、分居及婚姻無效' }
        ],
        related: [
          { href: '#ab-will', en: 'Make a will (Alberta) — divorce cancels gifts to your ex', zh: '立遺囑（Alberta）— 離婚會取消俾前配偶嘅贈與' }
        ]
      },
      // ---------------------------------------------------------------- a sales dispute (pack 3)
      {
        id: 'hk-sale', situation: 'sale', place: 'hk', checked: '2026-12-08',
        reviews: [
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.clic.org.hk/en/topics/consumer_complaints/consumer_protection/q1",
              "https://www.clic.org.hk/en/topics/consumer_complaints/consumer_protection/q6",
              "https://www.clic.org.hk/en/topics/consumer_complaints/case_illustration/Q2",
              "https://www.clic.org.hk/en/topics/consumer_complaints/consumer_protection/q3",
              "https://www.clic.org.hk/en/topics/consumer_complaints/channels_for_consumer_complaints/q1",
              "https://www.clic.org.hk/en/topics/consumer_complaints/channels_for_consumer_complaints/q2",
              "https://www.judiciary.hk/en/court_services_facilities/sc.html"
            ],
            "what": {
              "en": "Goods must be of satisfactory quality, fit for their purpose and as described; faulty goods may be rejected for a refund, but keeping them for a reasonable time without saying so counts as accepting them; no refund for a change of mind, an obvious or disclosed fault, or damage you caused; false trade descriptions and unfair trade practices are offences (Customs and Excise); the Consumer Council mediates but cannot sue; Small Claims Tribunal up to HK$75,000, no lawyers, a claim cannot be split to fit under the limit.",
              "zh": "貨品要有可商售（令人滿意）嘅品質、適合用途、與描述相符；有問題嘅貨品可以拒收退款，但保留一段合理時間而冇講就當接受咗；改變主意、已披露或明顯嘅毛病、自己整壞，冇權退款；虛假商品說明同不良營商手法屬刑事罪行（海關）；消委會可調解但唔可以代你起訴；小額錢債審裁處上限 HK$75,000、不准律師代表、唔可以拆細申索嚟就上限。"
            },
            "gaps": {
              "en": "The Sale of Goods Ordinance (Cap. 26), Trade Descriptions Ordinance (Cap. 362), Small Claims Tribunal Ordinance (Cap. 338) and Consumer Council Ordinance (Cap. 216) are cited at ordinance level from CLIC and the Judiciary; their section numbers were not read in the ordinance text. Tribunal fees and the time limit to sue are not on this card. Services (repairs, cleaning) are only mentioned.",
              "zh": "《貨品售賣條例》（第 26 章）、《商品說明條例》（第 362 章）、《小額錢債審裁處條例》（第 338 章）同《消費者委員會條例》（第 216 章）只按社區法網及司法機構頁面引用到條例層面；未喺條例原文逐條核對條號。卡上冇列審裁處收費同起訴時限。服務（維修、洗衣）只係提及。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'Faulty, unfit or not as described? Reject it quickly and ask for your money back — and if the shop refuses, you can claim up to HK$75,000 at the Small Claims Tribunal yourself.',
          kid: 'If something you bought is broken or not what you were told, say so quickly and ask for your money back.',
          law: [
            'Goods you buy must be of satisfactory quality, fit for their purpose (including a purpose you told the seller about) and match their description or sample.',
            'If they are not, you can reject them and get your money back — but say so clearly and promptly. Keeping goods for a reasonable time without complaining counts as accepting them; after that you may get compensation but not a full refund.',
            'There is no legal right to a refund if you simply changed your mind, if the fault was pointed out or obvious before you bought, or if you damaged or altered the goods.',
            'A false trade description or an unfair trade practice (such as a misleading omission or aggressive selling) is a criminal offence, enforced by the Customs and Excise Department.',
            'Claims up to HK$75,000 go to the Small Claims Tribunal. Lawyers may not represent either side, and you cannot split a bigger claim to fit under the limit.'
          ],
          options: [
            'Tell the seller in writing what is wrong and what you want (refund, repair or replacement); keep the receipt and photos.',
            'Ask the Consumer Council (hotline 2929 2222) to mediate. It cannot sue for you, but it can name traders publicly.',
            'Misleading description, pressure selling or unsafe goods: complain to the Customs and Excise Department.',
            'Still unpaid: claim at the Small Claims Tribunal — a Tribunal Officer and the Adjudicator first try to settle it.'
          ],
          mistake: 'Believing a “no refunds” sign or a line of small print ends your rights. If the goods are faulty, not as described or unfit, the law gives you remedies anyway — the sign only covers changing your mind.',
          advanced: [
            'Sale of Goods Ordinance (Cap. 26) — satisfactory quality, fitness, description and sample; acceptance and rejection of goods.',
            'Trade Descriptions Ordinance (Cap. 362) — false trade descriptions; unfair trade practices (Part IIB).',
            'Small Claims Tribunal Ordinance (Cap. 338) — claims up to HK$75,000; no legal representation.',
            'Consumer Council Ordinance (Cap. 216) — the Council’s mediation role.'
          ]
        },
        zh: {
          oneLine: '貨品有毛病、唔啱用或者同描述唔符？盡快拒收要求退款 — 商戶唔肯，你可以自己去小額錢債審裁處追討最多 HK$75,000。',
          kid: '買咗嘅嘢壞咗，或者同講嘅唔同，要快啲講，要求退錢。',
          law: [
            '你買嘅貨品要有令人滿意嘅品質、適合用途（包括你話俾賣方知嘅用途），而且要同描述或樣本相符。',
            '唔符合嘅話，你可以拒收並取回貨款 — 但要清楚、盡快講。保留貨品一段合理時間而冇投訴，就當你接受咗；之後你或者可以攞賠償，但未必可以全數退款。',
            '純粹改變主意、買之前已經講明或者明顯睇到嘅毛病、或者你自己整壞或改動過，法律上冇權退款。',
            '虛假商品說明或者不良營商手法（例如誤導性遺漏、威嚇性營業行為）屬刑事罪行，由海關執法。',
            'HK$75,000 或以下嘅申索去小額錢債審裁處。雙方都唔可以由律師代表，亦唔可以將較大嘅申索拆細嚟就上限。'
          ],
          options: [
            '以書面話俾賣方知有咩問題、你想點（退款、維修定換貨）；保留收據同相片。',
            '搵消費者委員會（熱線 2929 2222）調解。消委會唔可以代你起訴，但可以公開點名商戶。',
            '誤導性描述、迫銷或者貨品唔安全：向海關投訴。',
            '仍然唔肯賠：去小額錢債審裁處申索 — 審裁處主任同審裁官會先嘗試調停。'
          ],
          mistake: '以為「貨物出門，恕不退換」或者細字條款就令你冇晒權利。貨品有毛病、同描述唔符或者唔啱用，法律照樣保障你 — 嗰張告示只係講你改變主意嘅情況。',
          advanced: [
            '《貨品售賣條例》（第 26 章）— 品質、適用性、描述及樣本；接受及拒收貨品。',
            '《商品說明條例》（第 362 章）— 虛假商品說明；不良營商手法（第 IIB 部）。',
            '《小額錢債審裁處條例》（第 338 章）— HK$75,000 或以下嘅申索；不准律師代表。',
            '《消費者委員會條例》（第 216 章）— 消委會嘅調解角色。'
          ]
        },
        sources: [
          { url: 'https://www.clic.org.hk/en/topics/consumer_complaints/consumer_protection/q1', en: 'CLIC (HKU) — quality of goods', zh: '社區法網（港大）— 貨品品質' },
          { url: 'https://www.clic.org.hk/en/topics/consumer_complaints/consumer_protection/q6', en: 'CLIC — rejecting faulty goods', zh: '社區法網 — 拒收有問題嘅貨品' },
          { url: 'https://www.clic.org.hk/en/topics/consumer_complaints/case_illustration/Q2', en: 'CLIC — when a shop can refuse a refund', zh: '社區法網 — 商店幾時可以拒絕退款' },
          { url: 'https://www.clic.org.hk/en/topics/consumer_complaints/consumer_protection/q3', en: 'CLIC — false descriptions and unfair trade practices', zh: '社區法網 — 虛假描述及不良營商手法' },
          { url: 'https://www.clic.org.hk/en/topics/consumer_complaints/channels_for_consumer_complaints/q1', en: 'CLIC — Consumer Council and Customs', zh: '社區法網 — 消委會及海關' },
          { url: 'https://www.clic.org.hk/en/topics/consumer_complaints/channels_for_consumer_complaints/q2', en: 'CLIC — going to the Small Claims Tribunal', zh: '社區法網 — 去小額錢債審裁處' },
          { url: 'https://www.judiciary.hk/en/court_services_facilities/sc.html', en: 'Judiciary — Small Claims Tribunal', zh: '司法機構 — 小額錢債審裁處' }
        ],
        related: [
          { href: '#hk-deposit', en: 'Same tribunal: when your landlord keeps the deposit (Hong Kong)', zh: '同一個審裁處：業主唔還按金（香港）' }
        ]
      },
      {
        id: 'ab-sale', situation: 'sale', place: 'ab', checked: '2026-12-08',
        reviews: [
          {
            "date": "2026-12-08",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://kings-printer.alberta.ca/documents/Acts/S02.pdf",
              "https://kings-printer.alberta.ca/documents/Acts/C26P3.pdf",
              "https://www.alberta.ca/unfair-business-practices",
              "https://www.alberta.ca/file-consumer-complaint",
              "https://www.albertacourts.ca/cj/areas-of-law/civil"
            ],
            "what": {
              "en": "Sale of Goods Act (official text, current as of 2022-12-15, read): s. 16 implied conditions — fit for a purpose made known to the seller, merchantable quality when bought by description from a dealer, no condition for defects an examination should have revealed. Consumer Protection Act (official text, current as of 2026-09-01, read): s. 2(1) a waiver of your rights is void; s. 6 unfair practices, including misleading claims and a final price more than 10% (max $100) over an estimate; s. 7(1) cancel at no cost and claim damages; s. 7(3) recover the overpayment or damages if the goods cannot be returned; notice must state that you cancel and why, with a one-year limit; s. 13 action in the Court of King’s Bench. Service Alberta Consumer Investigations Unit; Alberta Court of Justice civil claims up to $100,000.",
              "zh": "Sale of Goods Act（已讀官方原文，2022-12-15 版本）：s. 16 隱含條件 — 適合你話俾賣方知嘅用途、向商戶按描述購買要有可商售品質、檢查時應發現嘅毛病不在此限。Consumer Protection Act（已讀官方原文，2026-09-01 版本）：s. 2(1) 放棄權利無效；s. 6 不公平手法，包括誤導性聲稱、最終價格超出報價 10%（上限 $100）；s. 7(1) 免費取消並索償；s. 7(3) 貨品無法退還時追討多付金額或賠償；通知要講明取消及原因，有一年時限；s. 13 向 Court of King’s Bench 起訴。Service Alberta 消費者調查組；Alberta Court of Justice 民事申索上限 $100,000。"
            },
            "gaps": {
              "en": "Court filing fees, the general time limit to sue (Limitations Act) and special contracts (door-to-door, online, vehicles, time shares) are not on this card. Exactly when the one-year notice period starts was not settled from the text — the card says to give notice promptly. No case law read.",
              "zh": "卡上冇列法院入紙費、一般起訴時限（Limitations Act）同特別合約（上門推銷、網購、汽車、分時度假）。一年通知期幾時開始計，未能單憑條文確定 — 卡上只叫你盡快通知。未讀案例。"
            }
          },
          {
            "date": "2026-12-09",
            "scope": "reading",
            "by": {
              "en": "Dawn Studio — AI-assisted wording check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助字眼覆核；未經律師覆核"
            },
            "what": {
              "en": "Added the plain line for ages 3 to 90 (EN + 繁中) and checked it against this card’s own text: it states no fact, figure or step the card does not already state.",
              "zh": "加入 3 至 90 歲都睇得明嘅一句（英文 + 繁中），並對照呢張卡本身內容核對：冇講任何卡上未有嘅事實、數字或者步驟。"
            },
            "gaps": {
              "en": "The sources were not re-read in this check, so it is not a re-check of the law: the card’s facts still rest on its source review of 2026-12-08, and its next-check date does not move.",
              "zh": "今次未重新核對來源，所以唔算重新核實法律：卡上事實仍然以 2026-12-08 對照來源嘅覆核為準，下次核實限期不變。"
            }
          }
        ],
        en: {
          oneLine: 'If a business misled or pressured you, Alberta law lets you cancel the deal at no cost — and no contract term can take that right away. Claims up to $100,000 go to the Alberta Court of Justice.',
          kid: 'If a business tricked you or pushed you to buy, you can undo the deal, and it costs you nothing.',
          law: [
            'Goods bought from a business that sells them must be of merchantable quality, and fit for any purpose you told the seller about — unless you examined them and the defect was one you should have seen.',
            'Unfair practices are banned before, during or after a sale — for example false or misleading claims about quality or price, pressure selling, or charging more than 10% (up to $100) over an estimate without your agreement.',
            'If a business used an unfair practice, you can cancel the deal at no cost or penalty and also claim damages. If the goods can no longer be returned, you can recover what you overpaid or your losses.',
            'You cannot sign away these rights: any waiver is void, and a vague contract is read in your favour.'
          ],
          options: [
            'Raise it with the business first, in writing, and keep copies of the contract, receipts and messages.',
            'Cancelling for an unfair practice: give the business notice saying you cancel (or want your money back) and why — do it promptly; the Act sets a one-year limit.',
            'File a complaint with Service Alberta’s Consumer Investigations Unit. It can investigate and penalise a business, but it is not a way to get your own money back.',
            'Sue: claims up to $100,000 go to the Alberta Court of Justice (Civil), where many people act without a lawyer; larger claims go to the Court of King’s Bench.'
          ],
          mistake: 'Thinking a “final sale” sign or a clause you signed means you have no rights. Rights under the Consumer Protection Act cannot be waived, so a misleading sale can still be cancelled whatever the paperwork says.',
          advanced: [
            'Sale of Goods Act, s. 16 — implied conditions of fitness and merchantable quality.',
            'Consumer Protection Act, s. 2(1) — waiver void; s. 6 — unfair practices; s. 7(1) — cancel at no cost, plus damages; s. 7(3) — recovery if the goods cannot be returned; s. 13 — action in the Court of King’s Bench.'
          ]
        },
        zh: {
          oneLine: '商戶誤導或者迫你買，Alberta 法律容許你免費取消交易 — 任何合約條款都唔可以奪走呢個權利。$100,000 或以下嘅申索去 Alberta Court of Justice。',
          kid: '商戶呃你或者迫你買，你可以取消交易，唔使俾任何費用。',
          law: [
            '向有賣呢類貨品嘅商戶買嘢，貨品要有可商售嘅品質，並適合你話俾賣方知嘅用途 — 除非你檢查過，而嗰個毛病係你應該睇到嘅。',
            '交易之前、期間或之後都唔准用不公平手法 — 例如對品質或價錢作虛假或誤導性聲稱、迫銷，或者未經你同意收超過報價 10%（上限 $100）。',
            '商戶用咗不公平手法，你可以免費、無罰款咁取消交易，仲可以索償。貨品已經退唔到，你可以追討多付咗嘅錢或者損失。',
            '呢啲權利唔可以簽走：任何放棄權利嘅條款都無效，合約含糊嘅地方會以對你有利嘅方式解讀。'
          ],
          options: [
            '先以書面同商戶反映，保留合約、收據同訊息副本。',
            '因不公平手法取消：通知商戶你取消（或者要求退錢）同埋原因 — 要盡快；條例訂有一年時限。',
            '向 Service Alberta 消費者調查組投訴。佢哋可以調查同懲處商戶，但唔係幫你攞返錢嘅途徑。',
            '起訴：$100,000 或以下嘅申索去 Alberta Court of Justice（民事），好多人唔請律師自己處理；更大嘅申索去 Court of King’s Bench。'
          ],
          mistake: '以為「最終銷售，不設退換」或者自己簽過嘅條款就代表冇晒權利。Consumer Protection Act 嘅權利唔可以放棄，所以誤導性嘅交易無論文件點寫都可以取消。',
          advanced: [
            'Sale of Goods Act 第 16 條 — 適用性同可商售品質嘅隱含條件。',
            'Consumer Protection Act 第 2(1) 條 — 放棄權利無效；第 6 條 — 不公平手法；第 7(1) 條 — 免費取消並索償；第 7(3) 條 — 貨品退唔到時追討；第 13 條 — 向 Court of King’s Bench 起訴。'
          ]
        },
        sources: [
          { url: 'https://kings-printer.alberta.ca/documents/Acts/S02.pdf', en: 'Sale of Goods Act (full text)', zh: 'Sale of Goods Act（全文）' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/C26P3.pdf', en: 'Consumer Protection Act (full text)', zh: 'Consumer Protection Act（全文）' },
          { url: 'https://www.alberta.ca/unfair-business-practices', en: 'Alberta.ca — unfair business practices', zh: 'Alberta 政府 — 不公平營商手法' },
          { url: 'https://www.alberta.ca/file-consumer-complaint', en: 'Alberta.ca — file a consumer complaint', zh: 'Alberta 政府 — 提出消費者投訴' },
          { url: 'https://www.albertacourts.ca/cj/areas-of-law/civil', en: 'Alberta Court of Justice — civil claims up to $100,000', zh: 'Alberta Court of Justice — $100,000 或以下嘅民事申索' }
        ],
        related: [
          { href: '#ab-deposit', en: 'Also about money owed: when your landlord keeps the deposit (Alberta)', zh: '同樣係追錢：業主唔還按金（Alberta）' }
        ]
      },
      // ---------------------------------------------------------------- a debt collector (pack 4)
      {
        id: 'hk-debt', situation: 'debt', place: 'hk', checked: '2026-12-09',
        reviews: [
          {
            "date": "2026-12-09",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.hklii.hk/en/legis/ord/347",
              "https://www.hklii.hk/en/legis/ord/200",
              "https://www.clic.org.hk/en/topics/consumerCredit/debt_collection_agents/what_are_they",
              "https://www.clic.org.hk/en/topics/consumerCredit/debt_collection_agents/illegal_debt_collection_activities",
              "https://www.clic.org.hk/en/topics/consumerCredit/debt_collection_agents/how_to_deal_with_debt_collectors",
              "https://www.clic.org.hk/en/topics/civilCase/before_civil_action/q7",
              "https://www.clic.org.hk/en/topics/bankruptcy_IndividualVoluntaryArrangement_Companies_Winding_up/individualVoluntaryArrangement/q1",
              "https://www.oro.gov.hk/eng/faq_usefullinks/faq/faq_iva.html",
              "https://www.oro.gov.hk/eng/faq_usefullinks/faq/faq_b.html",
              "https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/freeLegalAdviceScheme"
            ],
            "what": {
              "en": "Sections read in HKLII's dated consolidated text — HKLII versions: Cap. 347 of 2020-07-09, Cap. 200 of 2026-11-16. Limitation Ordinance s. 4(1) (an action founded on simple contract may not be brought after 6 years from when the cause of action accrued), s. 23(3) (if the person liable for a debt acknowledges it or makes any payment, the right of action accrues afresh on that date) and s. 24(1) (an acknowledgment must be in writing and signed); Crimes Ordinance s. 24 (threatening injury to a person, their reputation or property, to alarm them or make them do what they are not legally bound to do, is an offence). CLIC: banks, SFC-licensed firms and licensed money lenders must follow their codes; banks and licensed money lenders give advance written notice before engaging an agent, and the lender remains accountable for its agent; intimidation, harassment (persistent calls, calls at unreasonable hours, letters on walls or to employers and neighbours), false names and misleading claims are improper; family and friends who did not guarantee the debt must not be pursued; what to do (ask for the details, complain to the lender, then the HKMA Complaints Processing Centre or the Licensed Money Lenders Association; Privacy Commissioner; police if safety is at risk); 6 years for a contract claim; an IVA approved by the court and more than 75% of creditors by value binds all creditors; Free Legal Advice Scheme, no means test, 2526 5969. Official Receiver's Office: bankruptcy is a last resort; a first bankruptcy usually lasts 4 years.",
              "zh": "喺 HKLII 有日期嘅綜合文本逐條讀 — HKLII 版本：第 347 章 2020-07-09、第 200 章 2026-11-16。《時效條例》第 4(1) 條（基於簡單合約嘅訴訟，訴因產生後 6 年不得提出）、第 23(3) 條（欠債嘅人承認債項或作出任何付款，訴訟權由該日重新產生）、第 24(1) 條（承認要書面並簽署）；《刑事罪行條例》第 24 條（威脅傷害他人身體、名譽或財產，意圖令佢驚慌或令佢做法律上無責任做嘅事，屬犯罪）。社區法網：銀行、證監會持牌機構同持牌放債人要遵守各自守則；銀行同持牌放債人委聘收數公司前要書面預先通知，貸款人仍要為收數公司負責；恐嚇、騷擾（不斷來電、不合理時間來電、喺牆上貼追數信或寄去僱主同鄰居）、用假名、誤導都屬不當；冇做擔保嘅家人朋友唔應該被追；點應對（問清債務資料、向貸款人投訴，再搵金管局投訴處理中心或持牌放債人公會；私隱專員；有安全風險即報警）；合約申索 6 年；經法院批准、按價值超過 75% 債權人通過嘅個人自願安排對所有債權人有約束力；免費法律諮詢計劃，無須經濟審查，2526 5969。破產管理署：破產係最後手段；第一次破產通常為期 4 年。"
            },
            "gaps": {
              "en": "The sections were read in HKLII's consolidation of each ordinance (the versions above), not the verified copy on e-Legislation (elegislation.gov.hk does not answer scripts). The Code of Banking Practice and the money lenders' code themselves were not read (the HKMA copy did not load) — the card rests on CLIC's summary of them. The Bankruptcy Ordinance (Cap. 6) is cited at ordinance level. When the 6 years start for a credit-card or instalment debt was not settled from the text. No case law read.",
              "zh": "條文係喺 HKLII 嘅綜合文本讀（版本如上），唔係電子版香港法例嘅經核證版本（elegislation.gov.hk 唔回應程式讀取）。《銀行營運守則》同放債人守則本身未讀（金管局版本載入唔到）— 卡上內容根據社區法網嘅摘要。《破產條例》（第 6 章）只引用到條例層面。信用卡或分期債項嘅 6 年由幾時起計，未能單憑條文確定。未讀案例。"
            }
          }
        ],
        en: {
          oneLine: 'A debt collector must not threaten you, pester you with calls at unreasonable hours, or chase family and friends who did not guarantee the debt. Ask for the details, complain to the lender, and call the police if anyone is in danger.',
          kid: 'A debt collector must not scare you, call you all the time, or ask your family to pay for you.',
          law: [
            'Banks, licensed money lenders and SFC-licensed firms that use a debt collection agent must follow their codes. Banks and licensed money lenders must tell you in writing before an agent is engaged, and the lender stays answerable for what its agent does.',
            'An agent must not use intimidation or violence, physical or spoken. Persistent calls and messages, calls at unreasonable hours, demand letters on your walls or sent to your employer or neighbours, a false name, or misleading you into paying are all improper.',
            'Your family and friends do not owe your debt unless they signed a guarantee, and an agent must not try to collect from them.',
            'Threatening to hurt a person, their reputation or their property, to frighten them or make them do something they are not legally bound to do, is the crime of intimidation.',
            'A lender must generally sue on a contract debt within 6 years. But if you pay any part of it, or acknowledge it in a signed writing, the 6 years start again from that date.',
            'If you cannot pay: an individual voluntary arrangement (IVA) is a deal with your creditors that, once the court and more than 75% of creditors by value approve it, binds them all. Bankruptcy is the last resort; a first bankruptcy usually lasts 4 years.'
          ],
          options: [
            'Ask the agent for the details of the debt — how much, and the lender’s name. If they do not sound right, contact the lender directly.',
            'Keep a record of every call, message and letter.',
            'Complain to the lender first — it is answerable for its agent. Not satisfied: the HKMA’s Complaints Processing Centre (banks) or the Licensed Money Lenders Association. Misuse of your personal data: the Privacy Commissioner.',
            'If anyone’s safety is at risk, report it to the police at once.',
            'Free legal advice: the Free Legal Advice Scheme gives a free session with a volunteer lawyer, with no means test (2526 5969).',
            'If court papers arrive, do not ignore them — there is a short deadline to respond.'
          ],
          mistake: 'Paying a little, or signing a note that you owe the money, just to make the calls stop. A part payment or a signed acknowledgment starts the 6-year limitation period again from that date. Check the dates first, and get free advice.',
          advanced: [
            'Limitation Ordinance (Cap. 347) — s. 4(1) (6 years for an action on a contract); s. 23(3) (acknowledging a debt or paying part of it restarts the period); s. 24(1) (an acknowledgment must be in writing and signed).',
            'Crimes Ordinance (Cap. 200) — s. 24 (intimidation).',
            'Bankruptcy Ordinance (Cap. 6) — individual voluntary arrangements and bankruptcy.',
            'Code of Banking Practice and the licensed money lenders’ code — the debt-collection rules for lenders and their agents, as summarised by CLIC.'
          ]
        },
        zh: {
          oneLine: '收數公司唔可以恐嚇你、喺不合理時間不斷打俾你，亦唔可以追冇做擔保嘅家人朋友。問清楚債務資料、向貸款人投訴，有人有危險就報警。',
          kid: '收數嘅人唔可以嚇你、成日打俾你，亦唔可以叫你屋企人幫你還錢。',
          law: [
            '銀行、持牌放債人同證監會持牌機構用收數公司，要遵守各自嘅守則。銀行同持牌放債人委聘收數公司之前要書面通知你，而且貸款人要為收數公司嘅行為負責。',
            '收數公司唔可以用恐嚇或暴力，無論動手定開口。不斷打電話同傳訊息、喺不合理時間打電話、喺你屋企牆上貼追數信或者寄去你僱主同鄰居、用假名、誤導你還錢，全部都屬不當。',
            '你嘅家人朋友冇簽擔保，就唔使還你嘅債，收數公司亦唔可以向佢哋追數。',
            '威脅傷害一個人、佢嘅名譽或財產，嚟嚇佢或者迫佢做法律上無責任做嘅事，屬刑事恐嚇罪。',
            '貸款人一般要喺 6 年內就合約欠債起訴。但係你還咗任何部分，或者簽署書面承認個債，6 年就由嗰日重新計。',
            '還唔到錢：個人自願安排（IVA）係你同債權人達成嘅協議，經法院同按價值超過 75% 嘅債權人批准之後，對所有債權人都有約束力。破產係最後手段；第一次破產通常為期 4 年。'
          ],
          options: [
            '問收數公司債務詳情 — 欠幾多、貸款人係邊個。資料唔對路，直接聯絡貸款人。',
            '記低每次來電、訊息同信件。',
            '先向貸款人投訴 — 佢要為收數公司負責。唔滿意：金管局投訴處理中心（銀行）或持牌放債人公會。個人資料被濫用：私隱專員。',
            '有人人身安全受威脅，即刻報警。',
            '免費法律意見：免費法律諮詢計劃由義務律師提供一次免費諮詢，無須經濟審查（2526 5969）。',
            '收到法庭文件，千萬唔好唔理 — 回應期限好短。'
          ],
          mistake: '為咗停止來電，還少少錢或者簽字承認欠錢。部分還款或簽署承認，6 年時效會由嗰日重新計。先查清楚日期，並搵免費法律意見。',
          advanced: [
            '《時效條例》（第 347 章）— 第 4(1) 條（合約訴訟 6 年）；第 23(3) 條（承認債項或部分還款令時效重新計）；第 24(1) 條（承認要書面並簽署）。',
            '《刑事罪行條例》（第 200 章）— 第 24 條（恐嚇）。',
            '《破產條例》（第 6 章）— 個人自願安排及破產。',
            '《銀行營運守則》同持牌放債人守則 — 貸款人及收數公司嘅收數規則，按社區法網摘要。'
          ]
        },
        sources: [
          { url: 'https://www.hklii.hk/en/legis/ord/347', en: 'Limitation Ordinance (Cap. 347) — HKLII', zh: '《時效條例》（第 347 章）— HKLII' },
          { url: 'https://www.hklii.hk/en/legis/ord/200', en: 'Crimes Ordinance (Cap. 200) — HKLII', zh: '《刑事罪行條例》（第 200 章）— HKLII' },
          { url: 'https://www.clic.org.hk/en/topics/consumerCredit/debt_collection_agents/what_are_they', en: 'CLIC (HKU) — what debt collection agents are', zh: '社區法網（港大）— 乜嘢係收數公司' },
          { url: 'https://www.clic.org.hk/en/topics/consumerCredit/debt_collection_agents/illegal_debt_collection_activities', en: 'CLIC — illegal debt collection activities', zh: '社區法網 — 違法收數手法' },
          { url: 'https://www.clic.org.hk/en/topics/consumerCredit/debt_collection_agents/how_to_deal_with_debt_collectors', en: 'CLIC — how to deal with debt collectors', zh: '社區法網 — 點樣應付收數公司' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/before_civil_action/q7', en: 'CLIC — time limits for civil claims', zh: '社區法網 — 民事申索時限' },
          { url: 'https://www.clic.org.hk/en/topics/bankruptcy_IndividualVoluntaryArrangement_Companies_Winding_up/individualVoluntaryArrangement/q1', en: 'CLIC — individual voluntary arrangements', zh: '社區法網 — 個人自願安排' },
          { url: 'https://www.oro.gov.hk/eng/faq_usefullinks/faq/faq_iva.html', en: 'Official Receiver’s Office — IVA questions', zh: '破產管理署 — 個人自願安排常見問題' },
          { url: 'https://www.oro.gov.hk/eng/faq_usefullinks/faq/faq_b.html', en: 'Official Receiver’s Office — bankruptcy questions', zh: '破產管理署 — 破產常見問題' },
          { url: 'https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/freeLegalAdviceScheme', en: 'CLIC — Free Legal Advice Scheme', zh: '社區法網 — 免費法律諮詢計劃' }
        ],
        related: [
          { href: '#hk-sued', en: 'If court papers arrive: what to do when you are sued (Hong Kong)', zh: '收到法庭文件：俾人告點算（香港）' }
        ]
      },
      {
        id: 'ab-debt', situation: 'debt', place: 'ab', checked: '2026-12-09',
        reviews: [
          {
            "date": "2026-12-09",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://kings-printer.alberta.ca/documents/Acts/C26P3.pdf",
              "https://kings-printer.alberta.ca/documents/Regs/1999_194.pdf",
              "https://kings-printer.alberta.ca/documents/Acts/L12.pdf",
              "https://www.alberta.ca/information-collection-agencies-debt-repayment",
              "https://www.alberta.ca/file-consumer-complaint"
            ],
            "what": {
              "en": "Consumer Protection Act (official text, current as of 2026-09-01, read): Part 11 — s. 111 a collection agency and a collector must be licensed; s. 110(2) the Part does not apply to lawyers acting in practice; s. 114 statement of account on written request, not more often than once every 6 months. Collection and Debt Repayment Practices Regulation (official text, current as of 2026-07-01, read): s. 12(1) prohibited practices — calls only between 7 a.m. and 10 p.m.; no threats, harassment or excessive calls; no false information about police, a law firm, prison, court, lien or garnishment; no talk of the debt with anyone but the debtor, a guarantor, a representative or the creditor; family, friends and neighbours only to find an address or phone number; employer only to confirm employment before legal proceedings; stop once told in a verifiable way that the debt is disputed and the creditor should go to court; no more than 3 unsolicited contacts in 7 days (mail not counted); no cancelling a payment agreement being kept; no pursuing a non-judgment debt whose last payment or written acknowledgement is more than 6 years old. Limitations Act (official text, current as of 2022-12-15, read): s. 3(1) 2 years from discovery, 10 years at most; s. 8(2) an acknowledgment or part payment before the period ends restarts it; s. 9(1) an acknowledgment must be in writing and signed. Alberta.ca: licensing, the original creditor and lawyers are not covered, employer contacted on one occasion, police do not take part in debt collection; Consumer Investigations Unit investigates collection agencies (1-877-427-4088).",
              "zh": "Consumer Protection Act（已讀官方原文，2026-09-01 版本）：第 11 部 — s. 111 收數公司同收數員要領牌；s. 110(2) 本部唔適用於執業中嘅律師；s. 114 書面要求時要提供賬目結單，但唔使多過每 6 個月一次。Collection and Debt Repayment Practices Regulation（已讀官方原文，2026-07-01 版本）：s. 12(1) 禁止手法 — 只可以喺早上 7 時至晚上 10 時打電話；唔准恐嚇、騷擾或過量來電；唔准就警察、律師行、監獄、法院、留置權或扣押提供虛假資料；除債務人、擔保人、代表或債權人外唔准同人講個債；家人、朋友、鄰居只可以問地址或電話；僱主只可以喺起訴前確認受僱資料；以可核實方式被告知有爭議、要債權人上法院之後要停止聯絡；7 日內主動聯絡唔可以多過 3 次（郵寄唔計）；你守緊還款協議就唔准取消；最後一次還款或書面承認超過 6 年、又冇判決嘅債唔准追。Limitations Act（已讀官方原文，2022-12-15 版本）：s. 3(1) 由知悉起計 2 年，最長 10 年；s. 8(2) 時限屆滿前承認或部分還款會令時限重新計；s. 9(1) 承認要書面並簽署。Alberta 政府網頁：領牌、原債權人同律師不受規管、僱主只可以聯絡一次、警察唔參與收數；消費者調查組會調查收數公司（1-877-427-4088）。"
            },
            "gaps": {
              "en": "Civil Enforcement Regulation exemption amounts (what a creditor with a judgment cannot seize) were not read, so the card states none. The 30-day pause when an agency cannot give an accounting is on alberta.ca only; the Regulation section behind it was not read, so the card does not state it. Debts collected by the original creditor itself, bank set-off and bankruptcy are not covered here. No case law read.",
              "zh": "Civil Enforcement Regulation 嘅豁免金額（有判決嘅債權人唔可以扣押乜嘢）未讀，所以卡上冇列。收數公司未能提供賬目就要暫停 30 日嘅講法只見於 Alberta 政府網頁，背後嘅規例條文未讀，所以卡上冇講。原債權人自己追數、銀行抵銷同破產，呢張卡冇涵蓋。未讀案例。"
            }
          }
        ],
        en: {
          oneLine: 'A collector must be licensed, may call only between 7 a.m. and 10 p.m., and may not threaten you, lie to you or tell your neighbours about the debt. Say in writing that you dispute it and want the creditor to go to court, and the contact must stop.',
          kid: 'A debt collector may call only from 7 in the morning to 10 at night, and must never scare you or tell your neighbours.',
          law: [
            'Collection agencies and their collectors must hold an Alberta licence. These rules do not cover a business collecting its own debt, or a lawyer collecting for a client.',
            'A collector may not call you about the debt except between 7 a.m. and 10 p.m., or make more than 3 unsolicited contacts in any 7 days for the same creditor (letters by mail do not count).',
            'A collector may not threaten you, use abusive language or excessive pressure, or give false information — for example about the police, prison, court, a lien or garnishment. The police do not take part in debt collection, and only a court judgment lets anyone seize your property.',
            'A collector may not discuss the debt with anyone except you, a guarantor, your representative or the creditor. They may contact your family, friends or neighbours only to find your address or phone number, and your employer once, to confirm your job before going to court.',
            'If you tell the agency in writing (or in another way that can be checked) that the debt is in dispute and you want the creditor to take you to court, it must stop contacting you. You can ask in writing for a statement of account, at most once every 6 months.',
            'A creditor generally has 2 years from when it knew of the claim, and never more than 10 years, to sue. A collector may not pursue a debt with no judgment if your last payment or written acknowledgement was more than 6 years ago.'
          ],
          options: [
            'Ask for the collector’s name as shown on their licence and a written statement of account; keep a log of every call and letter.',
            'If you dispute the debt, say so in writing: the debt is in dispute and the creditor should take you to court.',
            'Report a collector who breaks the rules to Service Alberta’s Consumer Investigations Unit (1-877-427-4088). Threats of physical harm: call the police.',
            'If you owe it and can pay, get any payment plan in writing. A collector may not cancel or change it while you keep to its terms.',
            'If court papers arrive, do not ignore them — there is a short deadline to respond.'
          ],
          mistake: 'Making a small payment or signing that you owe the debt just to stop the calls. A part payment or a signed acknowledgment before the limitation period ends restarts the clock, giving the creditor more time to sue. Check the dates first.',
          advanced: [
            'Consumer Protection Act, Part 11 — s. 111 (licence required); s. 110(2) (lawyers acting in practice not covered); s. 114 (statement of account, once every 6 months).',
            'Collection and Debt Repayment Practices Regulation, s. 12(1) — prohibited practices: calling hours, harassment, false information, contact with family, neighbours and employers, disputed debts, 3 contacts in 7 days, payment agreements, debts over 6 years old.',
            'Limitations Act, s. 3(1) — 2 years from discovery, 10 years at most; s. 8(2) — an acknowledgment or part payment restarts the period; s. 9(1) — an acknowledgment must be in writing and signed.'
          ]
        },
        zh: {
          oneLine: '收數員一定要有牌，只可以喺早上 7 時至晚上 10 時打電話，唔可以恐嚇你、呃你，亦唔可以話俾你鄰居知你欠錢。以書面講明你有爭議、要債權人上法院，佢哋就要停止聯絡你。',
          kid: '收數嘅人只可以喺早上 7 時至晚上 10 時打俾你，唔可以嚇你，亦唔可以話俾鄰居知。',
          law: [
            '收數公司同佢哋嘅收數員要有 Alberta 牌照。呢啲規則唔適用於追自己數嘅商戶，亦唔適用於替客追數嘅律師。',
            '收數員只可以喺早上 7 時至晚上 10 時打電話追數；同一個債權人，7 日內主動聯絡唔可以多過 3 次（郵寄信件唔計）。',
            '收數員唔可以恐嚇你、用粗言穢語或過份施壓，亦唔可以提供虛假資料 — 例如講警察、坐監、法院、留置權或扣押。警察唔參與收數；只有法院判決先可以令人扣押你嘅財物。',
            '除咗你、擔保人、你嘅代表或債權人，收數員唔可以同任何人講你欠錢。佢哋只可以為咗搵你地址或電話而聯絡你嘅家人、朋友或鄰居；聯絡你僱主只可以一次，為咗起訴前確認你嘅工作。',
            '你以書面（或其他可以核實嘅方式）話俾收數公司知個債有爭議、要債權人告你上法院，佢就要停止聯絡你。你可以書面要求賬目結單，最多每 6 個月一次。',
            '債權人一般要喺知悉申索後 2 年內起訴，無論如何唔可以超過 10 年。冇判決嘅債，如果你最後一次還款或書面承認已經超過 6 年，收數員唔可以再追。'
          ],
          options: [
            '要求收數員講出牌照上嘅名，同埋書面賬目結單；記低每次來電同信件。',
            '你對個債有爭議，就以書面講明：個債有爭議，債權人應該告你上法院。',
            '收數員犯規，向 Service Alberta 消費者調查組舉報（1-877-427-4088）。恐嚇傷害你：報警。',
            '你確實欠錢又還得起，還款安排一定要書面。你守住條件，收數員就唔可以取消或者更改。',
            '收到法庭文件，千萬唔好唔理 — 回應期限好短。'
          ],
          mistake: '為咗停止來電，還少少錢或者簽字承認欠債。喺時限屆滿前部分還款或簽署承認，時限會重新計，債權人就多咗時間告你。先查清楚日期。',
          advanced: [
            'Consumer Protection Act 第 11 部 — 第 111 條（必須領牌）；第 110(2) 條（執業中嘅律師不受規管）；第 114 條（賬目結單，每 6 個月一次）。',
            'Collection and Debt Repayment Practices Regulation 第 12(1) 條 — 禁止手法：打電話時間、騷擾、虛假資料、聯絡家人鄰居同僱主、有爭議嘅債、7 日 3 次、還款協議、超過 6 年嘅債。',
            'Limitations Act 第 3(1) 條 — 由知悉起計 2 年，最長 10 年；第 8(2) 條 — 承認或部分還款令時限重新計；第 9(1) 條 — 承認要書面並簽署。'
          ]
        },
        sources: [
          { url: 'https://kings-printer.alberta.ca/documents/Acts/C26P3.pdf', en: 'Consumer Protection Act (full text)', zh: 'Consumer Protection Act（全文）' },
          { url: 'https://kings-printer.alberta.ca/documents/Regs/1999_194.pdf', en: 'Collection and Debt Repayment Practices Regulation (full text)', zh: 'Collection and Debt Repayment Practices Regulation（全文）' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/L12.pdf', en: 'Limitations Act (full text)', zh: 'Limitations Act（全文）' },
          { url: 'https://www.alberta.ca/information-collection-agencies-debt-repayment', en: 'Alberta.ca — creditors, collection agencies and debt repayment', zh: 'Alberta 政府 — 債權人、收數公司及債務償還' },
          { url: 'https://www.alberta.ca/file-consumer-complaint', en: 'Alberta.ca — file a consumer complaint', zh: 'Alberta 政府 — 提出消費者投訴' }
        ],
        related: [
          { href: '#ab-sued', en: 'If court papers arrive: what to do when you are sued (Alberta)', zh: '收到法庭文件：俾人告點算（Alberta）' }
        ]
      },
      // ---------------------------------------------------------------- sued: court papers arrived (pack 4)
      {
        id: 'hk-sued', situation: 'sued', place: 'hk', checked: '2026-12-09',
        reviews: [
          {
            "date": "2026-12-09",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.hklii.hk/en/legis/reg/4A",
              "https://www.hklii.hk/en/legis/ord/338",
              "https://www.hklii.hk/en/legis/ord/347",
              "https://www.clic.org.hk/en/topics/civilCase/against_civil_action/what-happens-if-the-defendant-does-not-file-an-acknowledgment-of-service-form-or-a-defence",
              "https://www.clic.org.hk/en/topics/civilCase/against_civil_action/what-should-i-do-if-i-decide-to-defend-the-case/acknowledgment-of-service/how-and-when-must-the-acknowledgment-of-service-be-filed",
              "https://www.clic.org.hk/en/topics/civilCase/against_civil_action/q1",
              "https://www.clic.org.hk/en/topics/civilCase/against_civil_action/should-i-defend-a-claim-that-is-started-against-me",
              "https://www.clic.org.hk/en/topics/civilCase/against_civil_action/if-the-defendant-considers-that-he-does-in-fact-owe-the-plaintiff-some-money-what-action-can-be-taken-by-the-defendant",
              "https://www.clic.org.hk/en/topics/civilCase/against_civil_action/if-a-default-judgment-has-been-entered-against-me-because-i-did-not-respond-to-the-claim-in-time-what-can-i-do",
              "https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/resourceCentre",
              "https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/freeLegalAdviceScheme",
              "https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/legalAidSchemeForCivilCases",
              "https://www.judiciary.hk/en/court_services_facilities/sc.html"
            ],
            "what": {
              "en": "Sections read in HKLII's dated consolidated text — HKLII versions: Cap. 4A of 2025-10-01, Cap. 338 of 2025-03-28, Cap. 347 of 2020-07-09. Rules of the High Court O. 12, r. 5 (time to acknowledge a writ served in Hong Kong: fourteen days after service, including the day of service) and O. 13, r. 1 (no notice of intention to defend a liquidated demand: final judgment for the sum claimed and costs); Small Claims Tribunal Ordinance s. 8 (a claim may not be split to fit the limit), s. 17(1) (a defendant who does not appear: the claimant may apply for judgment) and s. 19(1) (right of audience — not counsel or a solicitor); Limitation Ordinance s. 4(1) (6 years for an action on a simple contract). CLIC: Acknowledgment of Service within 14 days, filed at the Registry, not sent to the plaintiff; a posted or letter-box writ is normally served on the seventh day; defence generally 28 days after the acknowledgment deadline or the statement of claim, whichever is later; default judgment is an administrative act, no trial; losing a defended case normally means paying costs, litigants in person included; admitting all or part (Form 16); setting aside needs prompt action and usually a real prospect of defending; Resource Centre for Unrepresented Litigants (procedure, not legal advice); Free Legal Advice Scheme; Legal Aid's Ordinary Scheme does not cover Small Claims Tribunal claims or proceedings only about when and how to repay a debt. Judiciary: Small Claims Tribunal up to HK$75,000, no legal representation, defence before the call-over, judgment if the defendant does not appear, time to pay with a monthly income and expenditure table.",
              "zh": "喺 HKLII 有日期嘅綜合文本逐條讀 — HKLII 版本：第 4A 章 2025-10-01、第 338 章 2025-03-28、第 347 章 2020-07-09。《高等法院規則》O. 12, r. 5（喺香港送達嘅令狀，認收送達時限：送達後十四日，包括送達當日）同 O. 13, r. 1（算定索求冇發出擬抗辯通知：可登錄所申索款額連訟費嘅最終判決）；《小額錢債審裁處條例》第 8 條（唔可以拆細申索嚟就上限）、第 17(1) 條（被告缺席，申索人可申請判決）、第 19(1) 條（出庭發言權 — 大律師或律師除外）；《時效條例》第 4(1) 條（簡單合約訴訟 6 年）。社區法網：14 日內交認收送達書，交去登記處，唔係寄俾原告；郵寄或放入信箱嘅令狀一般當第七日送達；抗辯書一般喺認收限期或收到申索陳述書（以較遲者為準）後 28 日內；缺席判決係行政程序，唔使審訊；抗辯輸咗通常要付訟費，親自訴訟人一樣；承認全部或部分（表格 16）；撤銷要盡快並通常要顯示有實在機會抗辯；無律師代表訴訟人資源中心（程序協助，唔係法律意見）；免費法律諮詢計劃；法援普通計劃唔包小額錢債審裁處申索，亦唔包只係關於幾時同點樣還債嘅訴訟。司法機構：小額錢債審裁處上限 HK$75,000、不准律師代表、提訊前交抗辯、被告缺席可判、申請分期要列每月收支表。"
            },
            "gaps": {
              "en": "The sections were read in HKLII's consolidation of each ordinance and rule (the versions above), not the verified copy on e-Legislation (elegislation.gov.hk does not answer scripts). The HK$75,000 limit is from the Judiciary page; the Schedule of Cap. 338 that sets it did not load. The District Court rules (Cap. 336H) and the High Court time for a defence (O. 18) were not read — the card gives CLIC’s 14 and 28 days for both courts. Court fees are not shown. Legal Aid’s means and merits limits are not shown. No case law read.",
              "zh": "條文係喺 HKLII 嘅綜合文本讀（版本如上），唔係電子版香港法例嘅經核證版本（elegislation.gov.hk 唔回應程式讀取）。HK$75,000 上限根據司法機構網頁；訂明上限嘅第 338 章附表載入唔到。《區域法院規則》（第 336H 章）同高等法院抗辯時限（O. 18）未讀 — 卡上兩個法院都用社區法網嘅 14 日同 28 日。冇列法院收費。冇列法援嘅經濟審查同案情審查上限。未讀案例。"
            }
          }
        ],
        en: {
          oneLine: 'Served with a writ in the District Court or High Court? File an Acknowledgment of Service within 14 days, counting the day it was served — or the plaintiff can get judgment against you without a trial.',
          kid: 'If you get court papers, do not hide them. You have 14 days to tell the court you will answer.',
          law: [
            'A defendant served with a writ must file an Acknowledgment of Service at the court Registry — not send it to the plaintiff — within 14 days of service, counting the day of service. A writ posted or put through your letter box is normally treated as served on the seventh day after.',
            'If you do not acknowledge, or do not file a defence in time (generally 28 days after the acknowledgment deadline or receiving the statement of claim, whichever is later), the plaintiff can enter judgment without a trial. For a debt, that is final judgment for the amount claimed, plus costs.',
            'If you defend and lose, you will normally be ordered to pay the other side’s legal costs — even if you acted for yourself.',
            'Small Claims Tribunal (claims up to HK$75,000): no lawyers may represent either side. File your defence well before the call-over and attend: if you do not appear, the claimant can apply for judgment against you.',
            'You may have a defence the papers do not mention — for example that the claim was brought too late (generally 6 years for a contract claim).',
            'A default judgment can sometimes be set aside, but you must act promptly and usually show a real prospect of defending the claim.'
          ],
          options: [
            'The day the papers arrive, write down the date you were served, which court it is, and your deadline.',
            'To defend: file the Acknowledgment of Service on time, then your defence. If you owe only part, you can admit that part (Form 16) and dispute the rest.',
            'If you owe it all, you can admit the claim and ask for time to pay. At the Small Claims Tribunal, apply at the call-over with a table of your monthly income and spending.',
            'Free help: the Resource Centre for Unrepresented Litigants (High Court Building) helps with procedure, not legal advice; the Free Legal Advice Scheme gives a free session with a volunteer lawyer, no means test (2526 5969).',
            'Legal aid does not cover Small Claims Tribunal claims, or cases only about when and how you repay a debt. For other civil cases, ask the Legal Aid Department.',
            'Judgment entered because you missed the deadline? Act at once to apply to set it aside.'
          ],
          mistake: 'Thinking nothing happens if you ignore a writ, or that you can explain it all later. Miss the 14 days and the plaintiff can enter judgment as a paperwork step at the Registry — no trial, no hearing.',
          advanced: [
            'Rules of the High Court (Cap. 4A) — O. 12, r. 5 (14 days to acknowledge service, counting the day of service); O. 13, r. 1 (final judgment on a debt claim if no notice of intention to defend is given).',
            'Small Claims Tribunal Ordinance (Cap. 338) — s. 8 (a claim may not be split to fit the limit); s. 17(1) (judgment if the defendant does not appear); s. 19(1) (who may speak for a party — not counsel or a solicitor).',
            'Limitation Ordinance (Cap. 347) — s. 4(1) (6 years for an action on a contract).'
          ]
        },
        zh: {
          oneLine: '喺區域法院或高等法院收到令狀？要喺 14 日內（送達當日計埋）交認收送達書 — 否則原告唔使審訊就可以攞到對你不利嘅判決。',
          kid: '收到法庭文件，唔好收埋佢。你有 14 日話俾法院知你會回應。',
          law: [
            '被送達令狀嘅被告，要喺送達後 14 日內（送達當日計埋）向法院登記處交認收送達書 — 唔係寄俾原告。郵寄或放入信箱嘅令狀，一般當作喺之後第七日送達。',
            '冇交認收送達書，或者冇喺限期內交抗辯書（一般係認收限期或收到申索陳述書後 28 日，以較遲者為準），原告唔使審訊就可以登錄判決。如果係追債，就係所申索款額連訟費嘅最終判決。',
            '你抗辯而輸咗，通常要付對方訟費 — 就算你係自己代表自己都一樣。',
            '小額錢債審裁處（HK$75,000 或以下嘅申索）：雙方都唔可以由律師代表。要喺提訊之前交抗辯書並出席：你缺席，申索人可以申請判你輸。',
            '你可能有文件冇提到嘅抗辯 — 例如告得太遲（合約申索一般係 6 年）。',
            '缺席判決有時可以撤銷，但你要盡快行動，通常亦要顯示你有實在機會抗辯成功。'
          ],
          options: [
            '收到文件嗰日，記低幾時被送達、邊個法院、限期幾時。',
            '要抗辯：準時交認收送達書，之後交抗辯書。只係欠部分，可以承認嗰部分（表格 16），其餘爭議。',
            '確實全數欠，可以承認申索並要求分期還。喺小額錢債審裁處，就喺提訊時申請，並附每月收支表。',
            '免費協助：無律師代表訴訟人資源中心（高等法院大樓）協助程序，唔提供法律意見；免費法律諮詢計劃由義務律師提供一次免費諮詢，無須經濟審查（2526 5969）。',
            '法律援助唔包小額錢債審裁處申索，亦唔包只係關於幾時同點樣還債嘅案件。其他民事案件，問法律援助署。',
            '因為錯過限期而被判？即刻申請撤銷。'
          ],
          mistake: '以為唔理令狀就會冇事，或者以為之後先解釋都得。錯過 14 日，原告可以喺登記處辦手續就登錄判決 — 唔使審訊，亦唔使聆訊。',
          advanced: [
            '《高等法院規則》（第 4A 章）— O. 12, r. 5（14 日內認收送達，送達當日計埋）；O. 13, r. 1（冇發出擬抗辯通知，債項申索可登錄最終判決）。',
            '《小額錢債審裁處條例》（第 338 章）— 第 8 條（唔可以拆細申索嚟就上限）；第 17(1) 條（被告缺席可判）；第 19(1) 條（邊個可以代表一方發言 — 大律師或律師除外）。',
            '《時效條例》（第 347 章）— 第 4(1) 條（合約訴訟 6 年）。'
          ]
        },
        sources: [
          { url: 'https://www.hklii.hk/en/legis/reg/4A', en: 'Rules of the High Court (Cap. 4A) — HKLII', zh: '《高等法院規則》（第 4A 章）— HKLII' },
          { url: 'https://www.hklii.hk/en/legis/ord/338', en: 'Small Claims Tribunal Ordinance (Cap. 338) — HKLII', zh: '《小額錢債審裁處條例》（第 338 章）— HKLII' },
          { url: 'https://www.hklii.hk/en/legis/ord/347', en: 'Limitation Ordinance (Cap. 347) — HKLII', zh: '《時效條例》（第 347 章）— HKLII' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/against_civil_action/what-happens-if-the-defendant-does-not-file-an-acknowledgment-of-service-form-or-a-defence', en: 'CLIC (HKU) — if you do not acknowledge service or defend', zh: '社區法網（港大）— 冇交認收送達書或抗辯書會點' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/against_civil_action/what-should-i-do-if-i-decide-to-defend-the-case/acknowledgment-of-service/how-and-when-must-the-acknowledgment-of-service-be-filed', en: 'CLIC — how and when to file the Acknowledgment of Service', zh: '社區法網 — 點樣同幾時交認收送達書' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/against_civil_action/q1', en: 'CLIC — when a writ counts as served', zh: '社區法網 — 令狀幾時當作已送達' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/against_civil_action/should-i-defend-a-claim-that-is-started-against-me', en: 'CLIC — should I defend? (costs)', zh: '社區法網 — 應唔應該抗辯？（訟費）' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/against_civil_action/if-the-defendant-considers-that-he-does-in-fact-owe-the-plaintiff-some-money-what-action-can-be-taken-by-the-defendant', en: 'CLIC — if you owe some of it', zh: '社區法網 — 如果你確實欠部分' },
          { url: 'https://www.clic.org.hk/en/topics/civilCase/against_civil_action/if-a-default-judgment-has-been-entered-against-me-because-i-did-not-respond-to-the-claim-in-time-what-can-i-do', en: 'CLIC — setting aside a default judgment', zh: '社區法網 — 撤銷缺席判決' },
          { url: 'https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/resourceCentre', en: 'CLIC — Resource Centre for Unrepresented Litigants', zh: '社區法網 — 無律師代表訴訟人資源中心' },
          { url: 'https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/freeLegalAdviceScheme', en: 'CLIC — Free Legal Advice Scheme', zh: '社區法網 — 免費法律諮詢計劃' },
          { url: 'https://www.clic.org.hk/en/topics/legalAid/freeOrSubsidisedLegalAssistanceInHongKong/legalAidSchemeForCivilCases', en: 'CLIC — legal aid for civil cases', zh: '社區法網 — 民事法律援助' },
          { url: 'https://www.judiciary.hk/en/court_services_facilities/sc.html', en: 'Judiciary — Small Claims Tribunal', zh: '司法機構 — 小額錢債審裁處' }
        ],
        related: [
          { href: '#hk-debt', en: 'Before court: when a debt collector is chasing you (Hong Kong)', zh: '上法院之前：收數公司追數（香港）' },
          { href: '#hk-sale', en: 'Same tribunal, the other side: a sales dispute (Hong Kong)', zh: '同一個審裁處，反過嚟做申索人：買賣糾紛（香港）' }
        ]
      },
      {
        id: 'ab-sued', situation: 'sued', place: 'ab', checked: '2026-12-09',
        reviews: [
          {
            "date": "2026-12-09",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.albertacourts.ca/cj/areas-of-law/civil",
              "https://www.albertacourts.ca/cj/areas-of-law/civil/claims/served",
              "https://www.albertacourts.ca/cj/areas-of-law/civil/mediation",
              "https://www.albertacourts.ca/cj/areas-of-law/civil/resources",
              "https://kings-printer.alberta.ca/documents/Regs/2010_124.pdf",
              "https://kings-printer.alberta.ca/documents/Acts/L12.pdf",
              "https://www.alberta.ca/information-collection-agencies-debt-repayment"
            ],
            "what": {
              "en": "Alberta Court of Justice (Civil) pages: claims up to $100,000, larger claims to the Court of King’s Bench; a Dispute Note within 20 days of service in Alberta (30 days if served outside Alberta), next business day if the last day is a weekend or holiday, late only if the plaintiff has not asked to note you in default or for default judgment; ignoring the claim leads to default judgment, then seizure, liens, wage or bank garnishment and possibly the credit bureau; a filing fee, waivable for financial hardship; paying the plaintiff or into Court (all money claimed, interest and costs); consent to judgment and a Payment Hearing; mediation after a Dispute Note; Civil Claims Duty Counsel (free basic advice, Edmonton and Calgary courthouses) and Resolution and Court Administration Services (forms and procedure). Alberta Rules of Court (official text, current as of 2026-06-01, read): r. 3.31 statement of defence within 20 days if served in Alberta, one month elsewhere in Canada, 2 months outside Canada; r. 3.36 judgment or noting in default if none is filed; r. 3.39 judgment for a debt; r. 9.15 setting aside a default judgment. Limitations Act (official text, current as of 2022-12-15, read): s. 3(1) 2 years from discovery, 10 years at most, as a defence the defendant must plead.",
              "zh": "Alberta Court of Justice（民事）網頁：申索上限 $100,000，更大嘅去 Court of King’s Bench；喺 Alberta 被送達後 20 日內交 Dispute Note（喺 Alberta 以外送達 30 日），最後一日係週末或假期就順延到下一個工作日，原告未申請將你記錄為缺席或缺席判決先可以遲交；唔理就會有缺席判決，之後扣押財物、登記留置權、扣押人工或銀行戶口，亦可能報上信貸資料機構；入紙要收費，經濟困難可申請豁免；可以直接俾錢原告或者繳存法院（全數申索連利息同訟費）；可同意判決並申請 Payment Hearing；交咗 Dispute Note 之後可以調解；Civil Claims Duty Counsel（Edmonton 同 Calgary 法院大樓，免費基本意見）同 Resolution and Court Administration Services（表格同程序）。Alberta Rules of Court（已讀官方原文，2026-06-01 版本）：r. 3.31 喺 Alberta 被送達 20 日內交答辯書，加拿大其他地方一個月，加拿大以外 2 個月；r. 3.36 冇交就可以判決或記錄缺席；r. 3.39 債項判決；r. 9.15 撤銷缺席判決。Limitations Act（已讀官方原文，2022-12-15 版本）：s. 3(1) 由知悉起計 2 年，最長 10 年，要由被告提出作為抗辯。"
            },
            "gaps": {
              "en": "Filing fee amounts are not shown (the fee page was not read). The time limit to set aside a default judgment is not stated: r. 9.15(2) sets 20 days for judgments made without notice, and how it applies to each kind of default judgment was not settled from the text — the card says to act at once. Legal Aid Alberta’s civil-law page lists only adult guardianship and trusteeship, so the card names no legal-aid route. Court of King’s Bench self-help pages were not read. No case law read.",
              "zh": "卡上冇列入紙費金額（收費頁未讀）。撤銷缺席判決嘅時限冇講：r. 9.15(2) 對未經通知作出嘅判決訂 20 日，點樣套用落每種缺席判決，未能單憑條文確定 — 卡上只叫你即刻行動。Legal Aid Alberta 民事法律頁只列成年人監護同信託，所以卡上冇列法援途徑。Court of King’s Bench 嘅自助網頁未讀。未讀案例。"
            }
          }
        ],
        en: {
          oneLine: 'Court papers have a deadline. Served a Civil Claim in Alberta? You have 20 days to file a Dispute Note — miss it and the plaintiff can get judgment against you without a hearing.',
          kid: 'If you get court papers, do not hide them. You have 20 days to tell the court you do not agree.',
          law: [
            'Claims up to $100,000 are heard in the Alberta Court of Justice (Civil). Larger claims go to the Court of King’s Bench.',
            'Court of Justice: you have 20 days from being served the Civil Claim in Alberta (30 days if served outside Alberta) to file a Dispute Note. If the last day is a weekend or holiday, you have until the next business day. Filing late is possible only if the plaintiff has not yet asked to note you in default or for default judgment.',
            'Court of King’s Bench: you must file and serve a statement of defence within 20 days if served in Alberta (one month elsewhere in Canada, 2 months outside Canada). If you do not, the plaintiff can enter judgment against you — for a debt, just by proving you were served — or have you noted in default.',
            'A judgment does not go away if ignored: it can lead to seizure of property, a lien on land and garnishment of your wages or bank account, and it may be reported to the credit bureau.',
            'You may have a defence the papers do not mention — for example that the claim was brought too late: generally 2 years from when the plaintiff knew of it, never more than 10 years. You must raise it yourself.'
          ],
          options: [
            'Note the date you were served, which court it is, and your deadline — the day the papers arrive.',
            'If you dispute any of it, file a Dispute Note (Court of Justice) or a statement of defence (King’s Bench) before the deadline. There is a filing fee; you can apply to waive it if you cannot pay.',
            'If you owe it, you can pay the plaintiff directly or pay into Court (all money claimed, with interest and costs). If you cannot pay it all, you can consent to judgment and ask for a Payment Hearing.',
            'Free help: Civil Claims Duty Counsel in the Edmonton and Calgary courthouses give free basic advice; Resolution and Court Administration Services help with forms and procedure.',
            'Once a Dispute Note is filed, you can ask for mediation, or the court may choose your claim for it.',
            'Judgment entered because you missed the deadline? Apply to the Court at once to set it aside.'
          ],
          mistake: 'Thinking that ignoring the papers makes them go away, or that you can explain everything at a hearing later. If nothing is filed by the deadline, the plaintiff can get judgment without you, then garnishee your wages or bank account.',
          advanced: [
            'Alberta Rules of Court (Alta Reg 124/2010) — r. 3.31 (statement of defence: 20 days in Alberta); r. 3.36 (judgment or noting in default); r. 3.39 (default judgment for a debt); r. 9.15 (setting aside a judgment).',
            'Limitations Act, s. 3(1) — 2 years from discovery, 10 years at most; a defence the defendant must plead.',
            'Court of Justice civil claims (up to $100,000): Dispute Note within 20 days of service in Alberta, per the Court’s own guide.'
          ]
        },
        zh: {
          oneLine: '法庭文件有限期。喺 Alberta 收到 Civil Claim？你有 20 日交 Dispute Note — 錯過咗，原告可以唔使開庭就攞到對你不利嘅判決。',
          kid: '收到法庭文件，唔好收埋佢。你有 20 日話俾法院知你唔同意。',
          law: [
            '$100,000 或以下嘅申索由 Alberta Court of Justice（民事）審理；更大嘅去 Court of King’s Bench。',
            'Court of Justice：喺 Alberta 被送達 Civil Claim 之後，你有 20 日交 Dispute Note（喺 Alberta 以外送達就 30 日）。最後一日係週末或假期，就順延到下一個工作日。原告未申請將你記錄為缺席或申請缺席判決之前，先可以遲交。',
            'Court of King’s Bench：喺 Alberta 被送達，要喺 20 日內提交並送達答辯書（加拿大其他地方一個月，加拿大以外 2 個月）。冇交，原告可以登記判決 — 債項只要證明已送達就得 — 或者將你記錄為缺席。',
            '判決唔會因為你唔理而消失：可以引致扣押財物、喺土地登記留置權、扣押人工或銀行戶口，亦可能報上信貸資料機構。',
            '你可能有文件冇提到嘅抗辯 — 例如告得太遲：一般由原告知悉起計 2 年，無論如何唔超過 10 年。呢個抗辯要你自己提出。'
          ],
          options: [
            '收到文件嗰日就記低：幾時被送達、邊個法院、限期幾時。',
            '有任何爭議，就喺限期前交 Dispute Note（Court of Justice）或答辯書（King’s Bench）。入紙要收費；俾唔起可以申請豁免。',
            '確實欠錢，可以直接俾錢原告，或者繳存法院（全數申索，連利息同訟費）。一次過還唔到，可以同意判決並申請 Payment Hearing。',
            '免費協助：Edmonton 同 Calgary 法院大樓有 Civil Claims Duty Counsel 提供免費基本意見；Resolution and Court Administration Services 協助處理表格同程序。',
            '交咗 Dispute Note 之後，你可以要求調解，法院亦可能揀你宗案調解。',
            '因為錯過限期而被判？即刻向法院申請撤銷。'
          ],
          mistake: '以為唔理啲文件就會冇事，或者以為之後開庭先解釋都得。限期前乜都冇交，原告可以喺你缺席下攞到判決，之後扣你人工或銀行戶口。',
          advanced: [
            'Alberta Rules of Court（Alta Reg 124/2010）— r. 3.31（答辯書：喺 Alberta 20 日）；r. 3.36（判決或記錄缺席）；r. 3.39（債項缺席判決）；r. 9.15（撤銷判決）。',
            'Limitations Act 第 3(1) 條 — 由知悉起計 2 年，最長 10 年；要由被告提出嘅抗辯。',
            'Court of Justice 民事申索（$100,000 或以下）：根據法院自己嘅指引，喺 Alberta 被送達後 20 日內交 Dispute Note。'
          ]
        },
        sources: [
          { url: 'https://www.albertacourts.ca/cj/areas-of-law/civil', en: 'Alberta Court of Justice — civil claims up to $100,000', zh: 'Alberta Court of Justice — $100,000 或以下嘅民事申索' },
          { url: 'https://www.albertacourts.ca/cj/areas-of-law/civil/claims/served', en: 'Alberta Court of Justice — I have been served a Civil Claim', zh: 'Alberta Court of Justice — 我收到 Civil Claim' },
          { url: 'https://www.albertacourts.ca/cj/areas-of-law/civil/mediation', en: 'Alberta Court of Justice — mediation', zh: 'Alberta Court of Justice — 調解' },
          { url: 'https://www.albertacourts.ca/cj/areas-of-law/civil/resources', en: 'Alberta Court of Justice — free help (duty counsel, court services)', zh: 'Alberta Court of Justice — 免費協助（當值律師、法院服務）' },
          { url: 'https://kings-printer.alberta.ca/documents/Regs/2010_124.pdf', en: 'Alberta Rules of Court (full text)', zh: 'Alberta Rules of Court（全文）' },
          { url: 'https://kings-printer.alberta.ca/documents/Acts/L12.pdf', en: 'Limitations Act (full text)', zh: 'Limitations Act（全文）' },
          { url: 'https://www.alberta.ca/information-collection-agencies-debt-repayment', en: 'Alberta.ca — if you are sued for a debt', zh: 'Alberta 政府 — 因欠債被告' }
        ],
        related: [
          { href: '#ab-debt', en: 'Before court: when a debt collector is chasing you (Alberta)', zh: '上法院之前：收數公司追數（Alberta）' },
          { href: '#ab-sale', en: 'Same court, the other side: a sales dispute (Alberta)', zh: '同一個法院，反過嚟做原告：買賣糾紛（Alberta）' }
        ]
      },
      // ---------------------------------------------------------------- accident: a car accident (pack 5)
      {
        id: 'hk-accident', situation: 'accident', place: 'hk', checked: '2027-01-01',
        reviews: [
          {
            date: '2027-01-01',
            by: {
              en: 'Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer',
              zh: 'Dawn Studio — AI 輔助核實；未經律師覆核'
            },
            against: [
              'https://www.hklii.hk/en/legis/ord/374',
              'https://www.hklii.hk/en/legis/ord/272',
              'https://www.hklii.hk/en/legis/ord/347',
              'https://www.swd.gov.hk/en/pubsvc/socsecu/trafficacc/',
              'https://www.clic.org.hk/en/topics/personalInjuries/10_Traffic_Accident_Victims_Assistance_Scheme',
              'https://www.clic.org.hk/en/topics/personalInjuries/11_The_Motor_Insurers_Bureau',
              'https://www.clic.org.hk/en/topics/personalInjuries/6_Is_there_time_limit_for_filing_a_personal_injury_claim',
              'https://www.clic.org.hk/en/topics/personalInjuries/9_Law_Society_Free_Personal_Injury_Helpline',
              'https://www.clic.org.hk/en/topics/personalInjuries/12_Do_not_engage_recovery_agents_to_handle_your_claims',
              'https://www.judiciary.hk/en/court_services_facilities/sc.html'
            ],
            what: {
              en: 'Sections read in HKLII\'s dated consolidated text — HKLII versions: Cap. 374 of 2026-12-27, Cap. 272 of 2025-08-24, Cap. 347 of 2020-07-09. Road Traffic Ordinance s. 56(1) (the driver must stop if anyone other than the driver is hurt, or another vehicle, a listed animal or other property is damaged), s. 56(2) (give name and address, the owner\'s name and address and the registration number to a police officer or anyone with reasonable grounds to ask), s. 56(2A) (damage only and particulars not given: report in person to the police as soon as reasonably practicable, within 24 hours), s. 56(3) (anyone injured, including the driver: report in person within 24 hours, unless the driver\'s injuries prevent it), s. 56(5) and s. 56(6) (penalties) and s. 57(1) (after a death, serious injury or serious damage, moving a vehicle or changing evidence without police authority is an offence; s. 57(2) saving life, fire or another emergency is a defence). Motor Vehicles Insurance (Third Party Risks) Ordinance s. 4(1) (no use of a motor vehicle on a road without third-party insurance), s. 6(1) (the policy covers death and bodily injury) and s. 10(1) (the insurer must pay a judgment for that liability even if it could cancel the policy). Limitation Ordinance s. 27(4) (personal injury: 3 years from the accident or, if later, the date of knowledge), s. 30(1) (the court may override that limit) and s. 4(1) (6 years for other claims in tort). Social Welfare Department: who can apply for Traffic Accident Victims Assistance, the 6-month limit, the police report, 7 days of hospital or sick leave, property not covered. CLIC: no means test and fault does not matter; repayment out of later compensation; the Motor Insurers\' Bureau; the Law Society helpline; recovery agents. Judiciary: Small Claims Tribunal limit $75,000, damage to property included.',
              zh: '喺 HKLII 有日期嘅綜合文本逐條讀 — HKLII 版本：第 374 章 2026-12-27、第 272 章 2025-08-24、第 347 章 2020-07-09。《道路交通條例》第 56(1) 條（司機以外有人受傷，或者其他車輛、指明動物或財物受損，司機必須停車）、第 56(2) 條（向警員或有合理理由要求嘅人提供姓名地址、車主姓名地址同車牌號碼）、第 56(2A) 條（只有財物損毀而冇提供資料：要喺合理切實可行範圍內盡快、最遲 24 小時內親身報警）、第 56(3) 條（有人受傷，包括司機自己：24 小時內親身報警，除非司機傷到報唔到）、第 56(5) 條同第 56(6) 條（罰則）、第 57(1) 條（有人死亡、重傷或者嚴重損毀之後，未經警員准許移動車輛或改動證據屬犯罪；第 57(2) 條：救人、救火或其他緊急情況可以作為免責辯護）。《汽車保險（第三者風險）條例》第 4(1) 條（冇第三者保險唔可以喺道路用車）、第 6(1) 條（保單承保死亡同身體受傷）、第 10(1) 條（就算保險公司有權取消保單，都要支付呢類法律責任嘅判決）。《時效條例》第 27(4) 條（人身傷害：由意外日期或（如較遲）知悉日期起計 3 年）、第 30(1) 條（法院可以凌駕呢個時限）、第 4(1) 條（其他侵權申索 6 年）。社會福利署：交通意外傷亡援助嘅申請資格、6 個月限期、要已報警、7 日住院或病假、唔包財物。社區法網：無須經濟審查、不論過失；之後攞到賠償要退還；香港汽車保險局；律師會熱線；索償代理。司法機構：小額錢債審裁處上限 $75,000，包括財物損毀。'
            },
            gaps: {
              en: 'The sections were read in HKLII\'s consolidation of each ordinance (the versions above), not the verified copy on e-Legislation (elegislation.gov.hk does not answer scripts). The Traffic Accident Victims (Assistance Fund) Ordinance (Cap. 229) was not read; the card uses the Social Welfare Department\'s page (an older Police page says 3 days of sick leave; the Department\'s says 7). The Motor Insurers\' Bureau\'s own rules and deadlines, and the prescribed minimum insurance amount, were not read. Work injuries (employees\' compensation), fatal-accident claims and accidents on private roads are not covered. No case law read.',
              zh: '條文係喺 HKLII 嘅綜合文本讀（版本如上），唔係電子版香港法例嘅經核證版本（elegislation.gov.hk 唔回應程式讀取）。《交通意外傷亡者（援助基金）條例》（第 229 章）未讀；卡上根據社會福利署網頁（警務處一個舊網頁寫 3 日病假；社署寫 7 日）。香港汽車保險局自己嘅規則同限期，以及法定最低保額，未讀。工傷（僱員補償）、致命意外申索同私家路上嘅意外，呢張卡冇涵蓋。未讀案例。'
            }
          }
        ],
        en: {
          oneLine: 'Stop, help, and give your details. If anyone is hurt, the driver must report to the police in person within 24 hours. An injured person has 3 years to sue, but only 6 months to apply for the government’s accident assistance.',
          kid: 'If a car crash hurts someone, the driver must stop and tell the police within 24 hours. Hurt people can ask for help with money.',
          law: [
            'The driver must stop if someone else is hurt, or if another vehicle, other property, or an animal such as a dog, cat or horse is damaged or hurt. Driving off is a crime.',
            'The driver must give their name and address, the owner’s name and address and the registration number to a police officer, or to anyone with good reason to ask.',
            'If anyone is hurt, including the driver, the driver must report in person at the nearest police station or to a police officer as soon as they reasonably can, and within 24 hours, unless their own injuries prevent it. If there is only damage, the same 24-hour rule applies when the driver did not give their details.',
            'After a death, a serious injury or serious damage, do not move the vehicles or touch the evidence without a police officer’s permission, except to save life, put out a fire or deal with another emergency.',
            'Every vehicle used on a road must be insured for death or injury to other people. That compulsory cover is not for damage to your car.',
            'An injured person generally has 3 years to sue, from the accident or from when they knew of the injury and who caused it, if later. A claim for damage only is generally 6 years.'
          ],
          options: [
            'Call 999 if anyone is hurt. Take photos, and write down the other driver’s details, the registration number, witnesses and the police report number.',
            'Tell your insurer soon; your policy may set its own short deadline. See a doctor, and keep sick-leave papers and receipts.',
            'Hurt? Apply to the Social Welfare Department for Traffic Accident Victims Assistance within 6 months. There is no means test and it does not matter who was at fault. The accident must have been reported to the police, and the injury must have led to at least 7 days in hospital or on sick leave (or permanent disability or death). Enquiries: 2834 7472.',
            'If the other driver had no insurance or cannot be traced, ask the Motor Insurers’ Bureau of Hong Kong (2866 9681). It deals with injury and death, not damage.',
            'Free legal help: the Law Society’s helpline for people hurt in accidents gives up to 45 minutes with a solicitor by phone (8200 8002).',
            'Damage to your car up to HK$75,000: you can claim against the other side at the Small Claims Tribunal, where no lawyers are allowed.'
          ],
          mistake: 'Settling on the spot and not telling the police when someone is hurt. The 24-hour report is still required, and without a police report the injured person cannot get Traffic Accident Victims Assistance. Also avoid “recovery agents” who take a share of your compensation: their contracts are generally unenforceable.',
          advanced: [
            'Road Traffic Ordinance (Cap. 374) — s. 56(1) (duty to stop); s. 56(2) (particulars to give); s. 56(2A) (damage only: report within 24 hours if particulars were not given); s. 56(3) (injury: report within 24 hours); s. 57(1) (do not disturb the scene of a serious accident).',
            'Motor Vehicles Insurance (Third Party Risks) Ordinance (Cap. 272) — s. 4(1) (insurance is compulsory); s. 6(1) (it covers death and bodily injury); s. 10(1) (the insurer must pay a judgment).',
            'Limitation Ordinance (Cap. 347) — s. 27(4) (3 years for personal injury); s. 30(1) (the court may allow a late claim); s. 4(1) (6 years for other claims).',
            'Traffic Accident Victims (Assistance Fund) Ordinance (Cap. 229) — the assistance scheme, as described by the Social Welfare Department.'
          ]
        },
        zh: {
          oneLine: '停車、救人、交換資料。有人受傷，司機要喺 24 小時內親身報警。傷者有 3 年時間起訴，但申請政府嘅交通意外傷亡援助只有 6 個月。',
          kid: '撞車有人受傷，司機要停車，並喺 24 小時內話俾警察知。受傷嘅人可以申請援助金。',
          law: [
            '有其他人受傷，或者其他車輛、財物受損，或者狗、貓、馬等動物受傷，司機必須停車。不顧而去屬刑事罪行。',
            '司機要向警員，或者任何有合理理由要求嘅人，提供自己姓名地址、車主姓名地址同車牌號碼。',
            '有人受傷（包括司機自己），司機要盡快親身去最近嘅警署或向警員報告，最遲 24 小時內，除非自己傷到報唔到。只有財物損毀而司機冇提供資料，同樣要喺 24 小時內報警。',
            '有人死亡、重傷或者嚴重損毀之後，未經警員准許，唔好移動車輛或者掂證據；救人、救火或者應付其他緊急情況除外。',
            '喺道路上用嘅車，一定要有保險承保其他人嘅傷亡。呢份強制保險唔包你架車嘅損毀。',
            '傷者一般有 3 年時間起訴，由意外當日，或者知道傷勢同邊個造成嗰日（以較遲者為準）起計。只涉及財物損毀嘅申索一般係 6 年。'
          ],
          options: [
            '有人受傷就打 999。影相，記低對方司機資料、車牌、證人同警方報案編號。',
            '盡快通知你嘅保險公司；保單可能有自己嘅短限期。睇醫生，留低病假紙同收據。',
            '受咗傷？6 個月內向社會福利署申請交通意外傷亡援助。無須經濟審查，亦不論邊個有錯。意外要已經報警，而且傷勢導致最少 7 日住院或病假（或者永久傷殘、死亡）。查詢：2834 7472。',
            '對方司機冇保險或者搵唔到人：聯絡香港汽車保險局（2866 9681）。佢處理傷亡，唔處理財物損毀。',
            '免費法律協助：律師會嘅意外傷者熱線，由律師提供最多 45 分鐘電話諮詢（8200 8002）。',
            '架車損毀，HK$75,000 或以下：可以喺小額錢債審裁處向對方申索，嗰度唔准律師代表出庭。'
          ],
          mistake: '有人受傷，卻當場私了、冇報警。24 小時內報警嘅責任仍然存在，而且冇報警，傷者就攞唔到交通意外傷亡援助。亦要避開抽佣嘅「索償代理」：呢類合約一般唔可以強制執行。',
          advanced: [
            '《道路交通條例》（第 374 章）— 第 56(1) 條（停車責任）；第 56(2) 條（要提供嘅資料）；第 56(2A) 條（只有財物損毀：冇提供資料就要 24 小時內報警）；第 56(3) 條（有人受傷：24 小時內報警）；第 57(1) 條（嚴重意外唔好干擾現場）。',
            '《汽車保險（第三者風險）條例》（第 272 章）— 第 4(1) 條（強制保險）；第 6(1) 條（承保死亡同身體受傷）；第 10(1) 條（保險公司要支付判決）。',
            '《時效條例》（第 347 章）— 第 27(4) 條（人身傷害 3 年）；第 30(1) 條（法院可以准許逾期申索）；第 4(1) 條（其他申索 6 年）。',
            '《交通意外傷亡者（援助基金）條例》（第 229 章）— 援助計劃，按社會福利署說明。'
          ]
        },
        sources: [
          { url: 'https://www.hklii.hk/en/legis/ord/374', en: 'Road Traffic Ordinance (Cap. 374) — HKLII', zh: '《道路交通條例》（第 374 章）— HKLII' },
          { url: 'https://www.hklii.hk/en/legis/ord/272', en: 'Motor Vehicles Insurance (Third Party Risks) Ordinance (Cap. 272) — HKLII', zh: '《汽車保險（第三者風險）條例》（第 272 章）— HKLII' },
          { url: 'https://www.hklii.hk/en/legis/ord/347', en: 'Limitation Ordinance (Cap. 347) — HKLII', zh: '《時效條例》（第 347 章）— HKLII' },
          { url: 'https://www.swd.gov.hk/en/pubsvc/socsecu/trafficacc/', en: 'Social Welfare Department — Traffic Accident Victims Assistance Scheme', zh: '社會福利署 — 交通意外傷亡援助計劃' },
          { url: 'https://www.clic.org.hk/en/topics/personalInjuries/10_Traffic_Accident_Victims_Assistance_Scheme', en: 'CLIC (HKU) — Traffic Accident Victims Assistance Scheme', zh: '社區法網（港大）— 交通意外傷亡援助計劃' },
          { url: 'https://www.clic.org.hk/en/topics/personalInjuries/11_The_Motor_Insurers_Bureau', en: 'CLIC — the Motor Insurers’ Bureau', zh: '社區法網 — 香港汽車保險局' },
          { url: 'https://www.clic.org.hk/en/topics/personalInjuries/6_Is_there_time_limit_for_filing_a_personal_injury_claim', en: 'CLIC — time limit for personal injury claims', zh: '社區法網 — 人身傷害申索時限' },
          { url: 'https://www.clic.org.hk/en/topics/personalInjuries/9_Law_Society_Free_Personal_Injury_Helpline', en: 'CLIC — the Law Society’s free helpline', zh: '社區法網 — 律師會免費熱線' },
          { url: 'https://www.clic.org.hk/en/topics/personalInjuries/12_Do_not_engage_recovery_agents_to_handle_your_claims', en: 'CLIC — do not use recovery agents', zh: '社區法網 — 唔好用索償代理' },
          { url: 'https://www.judiciary.hk/en/court_services_facilities/sc.html', en: 'Judiciary — Small Claims Tribunal', zh: '司法機構 — 小額錢債審裁處' }
        ],
        related: [
          { href: '#hk-death', en: 'If someone died: what to do when a family member dies (Hong Kong)', zh: '有人離世：屋企人過咗身點算（香港）' },
          { href: '#hk-sued', en: 'If court papers arrive: what to do when you are sued (Hong Kong)', zh: '收到法庭文件：俾人告點算（香港）' }
        ]
      },
      {
        id: 'ab-accident', situation: 'accident', place: 'ab', checked: '2027-01-01',
        reviews: [
          {
            "date": "2027-01-01",
            "by": {
              "en": "Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer",
              "zh": "Dawn Studio — AI 輔助核實；未經律師覆核"
            },
            "against": [
              "https://www.alberta.ca/automobile-collisions-insurance",
              "https://www.alberta.ca/care-first-for-drivers",
              "https://www.alberta.ca/proclamations",
              "https://open.alberta.ca/publications/your-guide-to-care-first",
              "https://open.alberta.ca/publications/superintendent-of-insurance-bulletins-and-notices",
              "https://www.alberta.ca/system/files/tbf-superintendent-of-insurance-spf-no-1-owners-automobile-policy.pdf",
              "https://carefirsttribunal.ca/wp-content/uploads/2026/11/ACT-Tribunal-Rules.pdf",
              "https://carefirsttribunal.ca/how-it-works/",
              "https://open.alberta.ca/publications/care-first-practical-guide-for-brokers-and-agents",
              "https://docs.assembly.ab.ca/LADDAR_files/docs/bills/bill/legislature_31/session_1/20230530_bill-047.pdf",
              "https://docs.assembly.ab.ca/LADDAR_files/docs/bills/bill/legislature_31/session_2/20251023_bill-041.pdf"
            ],
            "what": {
              "en": "Second review, the same day, to find the deadlines. Tribunal appeal — two official texts agree: the Alberta Standard Owner's Automobile Policy (S.P.F. No. 1, approved by the Superintendent of Insurance, effective 2027-01-01), Section B item (10): a notice of appeal must be served within 60 days from the date the claimant received the insurer's decision; and the Tribunal's own Rules (effective 2027-01-01), Rule 19(2): 60 calendar days after receiving the decision, with no insurer review needed first; Rule 19(5): a late appeal may be accepted for satisfactory reasons; Rule 28: $75 online, $100 on paper; Rule 29: waiver for hardship. Insurer review: 60 calendar days after receiving the decision (same policy, item (8)). Lawsuits: the Government of Alberta's practical guide for brokers and agents (2026-12-17), part 4.6, says the other driver must be convicted or found guilty — a charge is not enough — of a specified driving offence under the Criminal Code, or under the Traffic Safety Act (only impaired-related offences and failing to stop for a peace officer). Act text re-read in Bill 47 and Bill 41: s. 2(1), s. 2.22(1), s. 4, s. 54(1) (a claim must be submitted within the prescribed period), s. 73(1) (60 calendar days to ask for a review), s. 80, s. 81(1), s. 85(2) (the Tribunal may accept a late appeal) and s. 86. Alberta.ca collisions, drivers and proclamations pages re-read: the $6,000 threshold and the in-force date stand.",
              "zh": "同日第二次覆核，目的係搵限期。向審裁處上訴 — 兩份官方文件一致：Alberta 標準車主汽車保單（S.P.F. No. 1，Superintendent of Insurance 批准，2027-01-01 生效）Section B 第 (10) 項：上訴通知要喺收到保險公司決定當日起 60 日內送達；審裁處自己嘅 Rules（2027-01-01 生效）Rule 19(2)：收到決定後 60 個曆日內，唔使先要求保險公司覆核；Rule 19(5)：有令人信納嘅理由，可以接納逾期上訴；Rule 28：網上 $75，紙本 $100；Rule 29：有經濟困難可申請豁免。保險公司覆核：收到決定後 60 個曆日內（同一保單第 (8) 項）。訴訟：Alberta 政府俾經紀同代理人嘅實務指南（2026-12-17）第 4.6 部講明，對方司機要被定罪或裁定有罪（只係被檢控並不足夠），罪行係 Criminal Code 嘅指明駕駛罪行，或者 Traffic Safety Act 之下嘅罪行（只限受影響駕駛相關罪行，同埋冇按執法人員指示停車）。法例文字喺 Bill 47 同 Bill 41 重讀：s. 2(1)、s. 2.22(1)、s. 4、s. 54(1)（申索要喺訂明限期內提交）、s. 73(1)（60 個曆日內要求覆核）、s. 80、s. 81(1)、s. 85(2)（審裁處可以接納逾期上訴）、s. 86。Alberta 政府撞車、司機須知同生效公告網頁已重讀：$6,000 門檻同生效日期不變。"
            },
            "fixed": {
              "en": "Added the 60-day Tribunal deadline, the appeal fee and the Tribunal's contact. The lawsuit line now says a conviction or finding of guilt is needed and which kinds of offence count.",
              "zh": "加入審裁處 60 日上訴限期、上訴費用同聯絡方法。訴訟一句而家講明要定罪或裁定有罪，同埋邊類罪行先計。"
            },
            "gaps": {
              "en": "The time limit for making a benefits claim is NOT confirmed. It is in the Automobile Insurance Administration Regulation, and the regulations were not read: kings-printer.alberta.ca blocks scripts, and CanLII refused too. No government page or policy form we could open prints the number. A non-government guide says 2 years from the accident; we have not checked that against the regulation, so the card does not rely on it. Also not read: the consolidated Automobile Insurance Act (read only in the two bills; wording changed in between), the Tribunal Regulation itself (the 60 days come from the policy form and the Tribunal's Rules, which both point to it), the Exclusions and Tort Bar Exceptions Regulation (the full list of offences), and the Traffic Safety Act and its rules-of-the-road regulation (the duties to stop and report come from alberta.ca). Whether asking for an insurer review changes the 60 days for the first decision is not clear from what we read, so the card says to count from the first letter. Alberta.ca's own list still says $5,000 for a police report but announces $6,000 from 2027-01-01; the card uses the announcement. The Limitations Act was not re-read. Uninsured drivers, accidents outside Alberta, e-scooters and power bicycles, and accidents before 2027 are not covered. No case law read.",
              "zh": "申領福利嘅限期未能確認。限期喺 Automobile Insurance Administration Regulation 入面，而規例未讀：kings-printer.alberta.ca 封鎖程式，CanLII 亦拒絕。我哋開到嘅政府網頁同保單都冇寫呢個數字。有一份非政府指南話係意外後 2 年；我哋未對照規例核實，所以卡上唔會當佢係準。另外未讀：Automobile Insurance Act 綜合文本（只喺兩份法案讀，中間字眼有改動）、審裁處規例本身（60 日係根據保單同審裁處 Rules，兩者都指向該規例）、Exclusions and Tort Bar Exceptions Regulation（罪行完整清單）、Traffic Safety Act 同其道路規則規例（停車同報警責任根據 Alberta 政府網頁）。要求保險公司覆核會唔會改變第一個決定嘅 60 日，已讀嘅文件講得唔清楚，所以卡上叫你由第一封信起計。Alberta 政府網頁清單仍寫 $5,000 要報警，但公布 2027-01-01 起為 $6,000；卡上用公布嘅數字。Limitations Act 今次未重讀。冇保險嘅司機、Alberta 以外嘅意外、電動滑板車同電動單車、2027 年之前嘅意外，呢張卡冇涵蓋。未讀案例。"
            }
          },
          {
            date: '2027-01-01',
            by: {
              en: 'Dawn Studio — AI-assisted fact-check; not yet reviewed by a lawyer',
              zh: 'Dawn Studio — AI 輔助核實；未經律師覆核'
            },
            against: [
              'https://www.alberta.ca/automobile-collisions-insurance',
              'https://www.alberta.ca/automobile-insurance-reform',
              'https://www.alberta.ca/care-first-for-drivers',
              'https://www.alberta.ca/proclamations',
              'https://open.alberta.ca/publications/your-guide-to-care-first',
              'https://open.alberta.ca/publications/care-first-guidebook-for-insurance-professionals',
              'https://open.alberta.ca/publications/superintendent-of-insurance-bulletins-and-notices',
              'https://docs.assembly.ab.ca/LADDAR_files/docs/bills/bill/legislature_31/session_1/20230530_bill-047.pdf',
              'https://docs.assembly.ab.ca/LADDAR_files/docs/bills/bill/legislature_31/session_2/20251023_bill-041.pdf'
            ],
            what: {
              en: 'Alberta.ca proclamations page: the Automobile Insurance Act (SA 2025 cA-47) was proclaimed in force on 2027-01-01. Act text read in the Legislative Assembly\'s bills — Bill 47 (2025, which created it) and Bill 41 (Financial Statutes Amendment Act, 2026 (No. 2), SA 2026 c19, royal assent 2026-12-03, which amends it): s. 2(1) (the benefit, lawsuit and appeal Parts apply to an accident on or after the day the section comes into force), s. 2.22(1) (2 years to start an action against your own insurer, from the loss for damage to an automobile), s. 4 (no action for bodily injury or death in an accident, with listed exceptions), s. 80 (action for pain and suffering and punitive damages against a driver convicted of a prescribed offence, and listed third parties), s. 81(1) (action for listed money losses above the benefit maximums) and s. 86 (appeal to the Tribunal; no insurer review needed first). Alberta.ca collisions page: what to do at the scene; when to report to the police; the damage threshold rises from $5,000 to $6,000 on 2027-01-01. Alberta.ca Care-First pages and the December 2026 guide: benefits whoever caused the accident; no overall limit on medical care; a first assessment within 12 weeks needs no approval; work accidents may fall under workers\' compensation; Consumer Support 780-643-2237. December 2026 guidebook for insurance professionals: decisions in writing with reasons; review by a different person if asked within 60 days; the review decision within 10 business days. Superintendent of Insurance Notice 11-2026 (December 2026): a regulation sets time limits for benefits claims.',
              zh: 'Alberta 政府 proclamations 網頁：Automobile Insurance Act（SA 2025 cA-47）已公布於 2027-01-01 生效。法例文字喺立法會法案讀 — Bill 47（2025 年，訂立本法）同 Bill 41（Financial Statutes Amendment Act, 2026 (No. 2)，SA 2026 c19，2026-12-03 御准，修訂本法）：s. 2(1)（福利、訴訟同上訴各部適用於條文生效當日或之後嘅意外）、s. 2.22(1)（起訴自己保險公司限期 2 年，汽車損毀由損失當日起計）、s. 4（唔可以就意外傷亡起訴，有列明例外）、s. 80（可以向被裁定犯訂明罪行嘅司機同列明第三方追討痛苦賠償同懲罰性賠償）、s. 81(1)（可以追討超出福利上限嘅列明金錢損失）、s. 86（向審裁處上訴；唔使先要求保險公司覆核）。Alberta 政府撞車網頁：現場點做；幾時要報警；損毀門檻於 2027-01-01 由 $5,000 升至 $6,000。Alberta 政府 Care-First 網頁同 2026 年 12 月指南：不論邊個造成意外都有福利；醫療護理冇整體上限；12 週內首次評估唔使批准；工作期間嘅意外可能屬工傷補償；Consumer Support 780-643-2237。2026 年 12 月保險從業員指引：決定要書面並附理由；60 日內要求覆核，要由另一個人覆核；10 個工作天內作出覆核決定。Superintendent of Insurance Notice 11-2026（2026 年 12 月）：規例訂明申領福利嘅限期。'
            },
            gaps: {
              en: 'The consolidated, in-force text of the Automobile Insurance Act, its regulations and the Traffic Safety Act on kings-printer.alberta.ca could not be read: the site blocks scripts. So: (1) the Act was read in the two bills, and the Act was also changed in between (Bill 41 quotes wording that differs from Bill 47), so section details may differ; (2) the regulations were not read — they set the time limit for a benefits claim, the deadline to appeal to the Tribunal, and which offences allow a lawsuit — so the card gives no number for these and tells you to ask; (3) the duties to stop and report are cited at Act level, from alberta.ca. Alberta.ca\'s own page still says $5,000 in its list but announces $6,000 from 2027-01-01; the card uses the announcement. The Limitations Act was not re-read. Uninsured drivers, accidents outside Alberta, e-scooters and power bicycles, and accidents before 2027 are not covered. No case law read.',
              zh: 'kings-printer.alberta.ca 上面 Automobile Insurance Act、其規例同 Traffic Safety Act 嘅現行綜合文本未能讀到：網站封鎖程式。所以：(1) 本法只喺兩份法案讀，中間仲有其他修訂（Bill 41 引用嘅字眼同 Bill 47 有出入），條文細節可能有分別；(2) 規例未讀 — 申領福利嘅限期、向審裁處上訴嘅限期、邊啲罪行容許起訴，都由規例訂明 — 所以卡上唔寫數字，叫你自己問清楚；(3) 停車同報警責任只引用到法例層面，根據 Alberta 政府網頁。該網頁清單仍寫 $5,000，但公布 2027-01-01 起為 $6,000；卡上用公布嘅數字。Limitations Act 今次未重讀。冇保險嘅司機、Alberta 以外嘅意外、電動滑板車同電動單車、2027 年之前嘅意外，呢張卡冇涵蓋。未讀案例。'
            }
          }
        ],
        en: {
          oneLine: 'Stop, help, and swap details. For accidents from January 1, 2027, car insurance pays for your care and lost income whoever caused the crash, and in most cases you cannot sue the other driver for your injuries. Tell your insurer as soon as you can.',
          kid: 'After a car crash, stop and check if anyone is hurt. Car insurance helps pay to make you better, no matter who caused it.',
          law: [
            'Every driver must stop and exchange contact and insurance information. Leaving can bring demerit points or a criminal charge.',
            'Report to the police if anyone is hurt, a driver has no licence, registration or insurance, a vehicle cannot be driven, or the total damage is $6,000 or more (it was $5,000 before January 1, 2027). Damage to a traffic sign, signal or other public property must be reported at once, whatever the amount.',
            'The new system, Care-First, covers accidents on or after January 1, 2027. It pays for care and treatment, income replacement, help with daily activities and more, whoever caused the accident. Medical care has no overall dollar limit, but it must be reasonable and necessary.',
            'In return, you generally cannot sue for injury or death. Exceptions include a driver found guilty of certain serious offences (such as impaired or dangerous driving, or fleeing the police) — being charged is not enough — some third parties such as a vehicle maker, and certain money losses above the benefit maximums.',
            'Your insurer must give its decisions in writing, with reasons. If you disagree, you have 60 days from the day you receive the decision to appeal to the Alberta Automobile Care-First Tribunal. You can ask the insurer for a review within 60 days too, but you do not need one first.',
            'An accident before January 1, 2027 stays under the old rules, where you could sue in more cases.'
          ],
          options: [
            'Call 911 if anyone is seriously hurt or you suspect a driver is impaired. Take photos, and write down names, licence plates, insurance details and the police file number.',
            'Do not admit fault, sign a statement or accept money at the scene.',
            'Call your own insurer as soon as you can and get a claim number. The regulations set a deadline to claim benefits. We could not confirm it, so ask in writing what deadline applies to your claim, and do not wait.',
            'See a doctor, nurse practitioner, physiotherapist or chiropractor early. The first assessment needs no approval from the insurer within 12 weeks of the accident.',
            'Hurt while working? It may be a workers’ compensation claim instead. Ask your employer or the Workers’ Compensation Board.',
            'Free help: Alberta’s Consumer Support explains Care-First (780-643-2237; toll-free in Alberta, dial 310-0000 first).',
            'Disagree with a decision? Write down the day you received it and count 60 days from that first letter, even if you also ask for a review. The Tribunal (780-415-4538, carefirsttribunal.ca) charges $75 online or $100 on paper, and can waive it if you cannot afford it. If you are late, appeal anyway and explain why; it may accept a good reason.'
          ],
          mistake: 'Waiting to sue the other driver, as people did before 2027. For a new accident your care and income come from insurance benefits, so the thing to do is open a claim early. If your insurer will not pay for damage to your car, you generally have 2 years from the damage to sue it.',
          advanced: [
            'Automobile Insurance Act (SA 2025, c. A-47), in force January 1, 2027 — s. 2(1) (applies to accidents from that day); s. 4 (no lawsuits for injury or death, with exceptions); s. 80 (lawsuits for pain and suffering against convicted drivers and listed third parties); s. 81(1) (lawsuits for listed losses above the maximums).',
            'Automobile Insurance Act — s. 54(1) (a claim must be made within the period set by regulation); s. 73(1) (60 days to ask the insurer for a review); s. 86 (appeals to the Tribunal); s. 85(2) (the Tribunal may accept a late appeal); s. 2.22(1) (2 years to sue your own insurer).',
            'Alberta Automobile Care-First Tribunal Regulation — sets the 60-day appeal period, as stated in the standard automobile policy (S.P.F. No. 1, Section B) and the Tribunal’s Rules (Rule 19).',
            'Financial Statutes Amendment Act, 2026 (No. 2) (SA 2026, c. 19) — the amendments that came with Care-First.',
            'Traffic Safety Act and its rules-of-the-road regulation — the duties to stop, exchange information and report, as described on alberta.ca.'
          ]
        },
        zh: {
          oneLine: '停車、救人、交換資料。2027 年 1 月 1 日起嘅意外，無論邊個造成，汽車保險都會支付你嘅護理同收入損失，而多數情況下你唔可以就受傷起訴對方司機。盡快通知你嘅保險公司。',
          kid: '撞車之後要停車，睇下有冇人受傷。無論係邊個造成，汽車保險都會幫手俾錢醫好你。',
          law: [
            '每個司機都要停車，並交換聯絡同保險資料。不顧而去，可以被扣分或者刑事檢控。',
            '以下情況要報警：有人受傷；有司機冇駕駛執照、車輛登記或保險；有車開唔到；或者總損毀達 $6,000 或以上（2027 年 1 月 1 日之前係 $5,000）。撞壞交通標誌、燈號或其他公共財物，無論幾多錢都要即刻報警。',
            '新制度叫 Care-First，適用於 2027 年 1 月 1 日或之後嘅意外。無論邊個造成意外，都會支付護理同治療、收入補償、日常生活協助等等。醫療護理冇整體金額上限，但必須合理同有需要。',
            '相對地，你一般唔可以就傷亡起訴。例外包括：司機被裁定犯某啲嚴重罪行（例如受影響下駕駛、危險駕駛或逃避警察；只係被檢控並不足夠）、某啲第三方（例如汽車製造商），同埋超出福利上限嘅某啲金錢損失。',
            '保險公司嘅決定要以書面作出並附理由。唔同意嘅話，由收到決定當日起計，你有 60 日時間向 Alberta Automobile Care-First Tribunal（審裁處）上訴。你亦可以喺 60 日內要求保險公司覆核，但唔使先覆核先至上訴。',
            '2027 年 1 月 1 日之前嘅意外仍然跟舊規則，可以起訴嘅情況較多。'
          ],
          options: [
            '有人重傷，或者懷疑有司機受酒精或藥物影響，打 911。影相，記低姓名、車牌、保險資料同警方檔案編號。',
            '喺現場唔好認錯、唔好簽聲明、唔好收錢了事。',
            '盡快打俾自己嘅保險公司，攞申索編號。規例訂明咗申領福利嘅限期，但我哋未能確認係幾耐，所以要以書面問清楚你嘅申索有咩限期，唔好等。',
            '盡早睇醫生、執業護士、物理治療師或脊醫。意外後 12 週內嘅首次評估，唔使保險公司批准。',
            '返工期間受傷？可能要改為申請工傷補償。問僱主或者 Workers’ Compensation Board。',
            '免費協助：Alberta 政府 Consumer Support 解答 Care-First 問題（780-643-2237；喺 Alberta 免費致電，先撥 310-0000）。',
            '唔同意決定？記低邊日收到，由第一封信起計 60 日，就算你同時要求覆核都係咁計。審裁處（780-415-4538，carefirsttribunal.ca）網上上訴收 $75，紙本 $100，負擔唔起可以申請豁免。遲咗都要照上訴並解釋原因；理由充分，審裁處可能接納。'
          ],
          mistake: '好似 2027 年之前咁，等住起訴對方司機。新意外嘅護理同收入由保險福利支付，所以最緊要係盡早開立申索。如果保險公司唔肯賠你架車嘅損毀，你一般有 2 年時間（由損毀當日起計）起訴佢。',
          advanced: [
            'Automobile Insurance Act（SA 2025, c. A-47），2027 年 1 月 1 日生效 — 第 2(1) 條（適用於當日起嘅意外）；第 4 條（唔可以就傷亡起訴，有例外）；第 80 條（可以向被定罪司機同列明第三方追討痛苦賠償）；第 81(1) 條（可以追討超出上限嘅列明損失）。',
            'Automobile Insurance Act — 第 54(1) 條（申索要喺規例訂明嘅限期內提出）；第 73(1) 條（60 日內要求保險公司覆核）；第 86 條（向審裁處上訴）；第 85(2) 條（審裁處可以接納逾期上訴）；第 2.22(1) 條（起訴自己保險公司嘅限期係 2 年）。',
            'Alberta Automobile Care-First Tribunal Regulation — 訂明 60 日上訴期，按標準汽車保單（S.P.F. No. 1，Section B）同審裁處 Rules（Rule 19）所述。',
            'Financial Statutes Amendment Act, 2026 (No. 2)（SA 2026, c. 19）— 配合 Care-First 嘅修訂。',
            'Traffic Safety Act 同其道路規則規例 — 停車、交換資料同報警嘅責任，按 Alberta 政府網頁說明。'
          ]
        },
        sources: [
          { url: 'https://www.alberta.ca/automobile-collisions-insurance', en: 'Alberta.ca — automobile collisions and insurance', zh: 'Alberta 政府 — 汽車碰撞及保險' },
          { url: 'https://www.alberta.ca/automobile-insurance-reform', en: 'Alberta.ca — Care-First auto insurance', zh: 'Alberta 政府 — Care-First 汽車保險' },
          { url: 'https://www.alberta.ca/care-first-for-drivers', en: 'Alberta.ca — Care-First for drivers (when you can still sue)', zh: 'Alberta 政府 — Care-First 司機須知（幾時仍可起訴）' },
          { url: 'https://open.alberta.ca/publications/your-guide-to-care-first', en: 'Government of Alberta — Your Guide to Care-First (December 2026)', zh: 'Alberta 政府 — Care-First 指南（2026 年 12 月）' },
          { url: 'https://open.alberta.ca/publications/care-first-guidebook-for-insurance-professionals', en: 'Government of Alberta — Care-First guidebook for insurance professionals', zh: 'Alberta 政府 — Care-First 保險從業員指引' },
          { url: 'https://open.alberta.ca/publications/superintendent-of-insurance-bulletins-and-notices', en: 'Superintendent of Insurance — notices (11-2026: new Care-First regulations)', zh: 'Superintendent of Insurance — 通告（11-2026：Care-First 新規例）' },
          { url: 'https://www.alberta.ca/system/files/tbf-superintendent-of-insurance-spf-no-1-owners-automobile-policy.pdf', en: 'Superintendent of Insurance — standard automobile policy, in force January 1, 2027 (60 days to appeal)', zh: 'Superintendent of Insurance — 標準汽車保單，2027 年 1 月 1 日生效（60 日上訴期）' },
          { url: 'https://carefirsttribunal.ca/wp-content/uploads/2026/11/ACT-Tribunal-Rules.pdf', en: 'Alberta Automobile Care-First Tribunal — Rules (Rule 19: 60 days; Rule 28: fee)', zh: 'Alberta Automobile Care-First Tribunal — Rules（Rule 19：60 日；Rule 28：費用）' },
          { url: 'https://carefirsttribunal.ca/how-it-works/', en: 'Alberta Automobile Care-First Tribunal — how an appeal works', zh: 'Alberta Automobile Care-First Tribunal — 上訴程序' },
          { url: 'https://open.alberta.ca/publications/care-first-practical-guide-for-brokers-and-agents', en: 'Government of Alberta — Care-First practical guide (December 2026; when you can sue)', zh: 'Alberta 政府 — Care-First 實務指南（2026 年 12 月；幾時可以起訴）' },
          { url: 'https://www.alberta.ca/proclamations', en: 'Alberta.ca — proclamations (the Act in force January 1, 2027)', zh: 'Alberta 政府 — 生效公告（本法 2027 年 1 月 1 日生效）' },
          { url: 'https://docs.assembly.ab.ca/LADDAR_files/docs/bills/bill/legislature_31/session_1/20230530_bill-047.pdf', en: 'Legislative Assembly of Alberta — Bill 47, Automobile Insurance Act (2025)', zh: 'Alberta 立法會 — Bill 47，Automobile Insurance Act（2025）' },
          { url: 'https://docs.assembly.ab.ca/LADDAR_files/docs/bills/bill/legislature_31/session_2/20251023_bill-041.pdf', en: 'Legislative Assembly of Alberta — Bill 41 (2026), which amends it', zh: 'Alberta 立法會 — Bill 41（2026），修訂本法' }
        ],
        related: [
          { href: '#ab-death', en: 'If someone died: what to do when a family member dies (Alberta)', zh: '有人離世：屋企人過咗身點算（Alberta）' },
          { href: '#ab-sued', en: 'If court papers arrive: what to do when you are sued (Alberta)', zh: '收到法庭文件：俾人告點算（Alberta）' }
        ]
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.OPENLAW_CARDS = DATA;
})(typeof window !== 'undefined' ? window : this);
