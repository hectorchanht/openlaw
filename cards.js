/* OpenLaw seed content pack — situation cards, Hong Kong + Alberta.
 * Every fact here was checked against the official source listed on its card on the date in `checked`.
 * Rules (law.js enforces them; test.js fails if any breaks):
 *  - every card has a place (hk / ab) — a card without a place is a defect;
 *  - every card has at least one source, all on an official or public-legal-information host;
 *  - every card has EN and 繁中 for every field;
 *  - every card has a `checked` date, within its situation's `reviewDays` (default and max 365);
 *  - every card has a public review log (`reviews`) and its newest review date equals `checked`.
 * Plain data, no build. Exposes window.OPENLAW_CARDS and module.exports.
 */
(function (root) {
  'use strict';

  var DATA = {
    updated: '2026-12-06',
    situations: [
      // reviewDays: tenancy + employment limits move often → 180; wills → 365 (DECISIONS.md D3)
      { id: 'deposit', en: 'My landlord kept my deposit', zh: '業主唔還按金', reviewDays: 180 },
      { id: 'fired', en: 'I was let go from my job', zh: '我俾公司炒咗', reviewDays: 180 },
      { id: 'will', en: 'I want to make a will', zh: '我想立遺囑', reviewDays: 365 }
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
          }
        ],
        en: {
          oneLine: 'Your tenancy agreement decides when the deposit comes back; if your landlord will not pay, you can claim it at the Small Claims Tribunal yourself.',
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
          }
        ],
        en: {
          oneLine: 'Within 10 days of you moving out, your landlord must return the deposit with interest, or give you a written list of deductions and the balance.',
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
          }
        ],
        en: {
          oneLine: 'Your employer must give the notice in your contract (at least 7 days, or one month if none was agreed) or pay you wages instead — and after 2 or 5 years you may be owed more.',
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
          }
        ],
        en: {
          oneLine: 'After 90 days on the job, your employer owes you written notice or termination pay — 1 to 8 weeks depending on how long you worked — and a court may award more.',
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
          }
        ],
        en: {
          oneLine: 'Write it, sign it in front of two witnesses who are there at the same time, and never let a beneficiary witness it — and know that getting married cancels it.',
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
          }
        ],
        en: {
          oneLine: 'Sign it in front of two witnesses — or write the whole thing by hand and sign it, with no witnesses needed. Marriage does not cancel it; divorce cancels gifts to your ex.',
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
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.OPENLAW_CARDS = DATA;
})(typeof window !== 'undefined' ? window : this);
