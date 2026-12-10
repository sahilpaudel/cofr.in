// Extract structured summary fields from bank, credit-card, loan, and NPS statement text.

const AMT = '(?:₹|C|inr|rs\\.?)?\\s*';
const parseNum = (s) => parseFloat(String(s).replace(/,/g, ''));

function execFirst(text, patterns) {
  for (const re of patterns) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) return m;
  }
  return null;
}

function firstAmount(text, patterns) {
  const m = execFirst(text, patterns);
  if (!m) return null;
  const v = parseNum(m[1]);
  return Number.isFinite(v) && v >= 0 ? v : null;
}

function firstMatch(text, patterns) {
  const m = execFirst(text, patterns);
  return m ? m[1].trim() : null;
}

function firstInt(text, patterns) {
  const m = execFirst(text, patterns);
  if (!m) return null;
  const v = parseInt(m[1], 10);
  return Number.isNaN(v) ? null : v;
}

// Scan forward up to maxLook non-empty lines after a line matching labelRe,
// returning the first truthy result from parseLine(line).
function findAfterLabel(lines, labelRe, maxLook, parseLine) {
  for (let i = 0; i < lines.length; i++) {
    labelRe.lastIndex = 0;
    if (!labelRe.test(lines[i])) continue;
    let seen = 0;
    for (let j = i + 1; j < lines.length && seen < maxLook; j++) {
      if (!lines[j]) continue;
      seen++;
      const res = parseLine(lines[j]);
      if (res != null) return res;
    }
  }
  return null;
}

// HDFC CC statements put the label on one line and the value on the next.
// Also handles amounts without decimals (e.g. C3,72,000 for credit limits).
function firstAmountAfterLabel(lines, labelPatterns, maxLook = 3) {
  for (const re of labelPatterns) {
    const found = findAfterLabel(lines, re, maxLook, (line) => {
      const m = /(?:[C₹]|inr|rs\.?)\s*([\d,]+(?:\.\d{1,2})?)|([\d,]+\.\d{1,2})/.exec(line);
      if (!m) return null;
      const v = parseNum(m[1] || m[2]);
      return v > 0 ? v : null;
    });
    if (found != null) return found;
  }
  return null;
}

// DCB Bank "Consolidated Statement of Account" puts Operative Accounts column headers
// on one line ("... Opening Balance Closing Balance") and values on subsequent lines:
//   NIYOX - INR 082XXXXXX7306 YES NO NIL 60,344.43 60,344.43
//   Total 0.00 60,344.43 60,344.43
function parseDcbPortfolioSummary(lines) {
  for (let i = 0; i < lines.length; i++) {
    if (!/operative\s+accounts.*opening\s+balance.*closing\s+balance/i.test(lines[i])) continue;

    let firstRow = null;
    for (let j = i + 1; j < Math.min(i + 15, lines.length); j++) {
      const line = lines[j];
      if (!line) continue;
      if (/^(?:loans\s+and\s+mortgages|account\s+details|pending\s+charges)/i.test(line)) break;

      const amts = [...line.matchAll(/([\d,]+\.\d{2})/g)].map((m) => parseNum(m[1]));
      if (amts.length < 2) continue;

      const pair = {
        openingBalance: amts[amts.length - 2],
        closingBalance: amts[amts.length - 1],
      };
      if (/^total\b/i.test(line)) return pair;
      if (!firstRow) firstRow = pair;
    }
    if (firstRow) return firstRow;
  }
  return null;
}

export function parseBankStatement(text) {
  const lines = text.split('\n').map((l) => l.trim());
  const dcb = parseDcbPortfolioSummary(lines);

  return {
    period: firstMatch(text, [
      /(?:statement|account)\s+(?:period|for)\s*:?\s*([A-Za-z]+\s+\d{4})/gi,
      /for\s+the\s+(?:month|period)\s+(?:of\s+)?([A-Za-z]+\s+\d{4})/gi,
      /period\s*:?\s*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}\s+to\s+\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
      // Kotak: "01 Apr 2026 - 30 Apr 2026"
      /(\d{1,2}\s+[A-Za-z]{3}\s+\d{4}\s*[-–]\s*\d{1,2}\s+[A-Za-z]{3}\s+\d{4})/g,
    ]),
    openingBalance: firstAmount(text, [
      new RegExp(`opening\\s+bal(?:ance)?\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      // Kotak format: "Opening Balance - - - 8,883.13" (dashes as column placeholders)
      /opening\s+bal(?:ance)?[^₹\d\n]{0,30}([\d,]+\.\d{2})/gi,
    ]) ?? dcb?.openingBalance ?? null,
    closingBalance: firstAmount(text, [
      new RegExp(`closing\\s+(?:bal(?:ance)?|amount)[^\\S\\n]*:?[^\\S\\n]*(?:₹|C|inr|rs\\.?)?[^\\S\\n]*(?<![.\\d])([\\d,]+(?:\\.\\d{1,2})?)(?![.\\/\\d]|-\\d)`, 'gi'),
      /closing\s+(?:bal(?:ance)?|amount)[^\n]{0,40}?(?<![.\d])([\d,]+\.\d{2})(?![.\d])/gi,
    ]) ?? dcb?.closingBalance ?? null,
    totalCredits: firstAmount(text, [
      new RegExp(`total\\s+credits?\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`total\\s+credits?\\s*\\([^)]*\\)\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
    ]),
    totalDebits: firstAmount(text, [
      new RegExp(`total\\s+debits?\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`total\\s+debits?\\s*\\([^)]*\\)\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
    ]),
    creditCount: firstInt(text, [
      /no\.?\s+of\s+credit\s+transactions?\s*:?\s*(\d+)/gi,
      /credit\s+transactions?\s*:?\s*(\d+)/gi,
    ]),
    debitCount: firstInt(text, [
      /no\.?\s+of\s+debit\s+transactions?\s*:?\s*(\d+)/gi,
      /debit\s+transactions?\s*:?\s*(\d+)/gi,
    ]),
  };
}

export function parseCreditCardStatement(text) {
  const lines = text.split('\n').map((l) => l.trim());

  // HDFC CC: after y-bucket merging, summary values land on ONE line:
  //   "C 34,278.17 C 36,543.45 + C 40,471.35 + C 0.00 = C 38,206.00"
  // The amount after "=" is the actual total due.
  const hdfcTotalDue = findAfterLabel(lines, /total\s+amount\s+due/i, 5, (line) => {
    const m = /=\s*[C₹]\s*([\d,]+(?:\.\d{1,2})?)/.exec(line);
    return m ? parseNum(m[1]) : null;
  });

  // HDFC CC: "MINIMUM DUE DUE DATE" on one line; values on another: "C 1,918.00 05 May, 2026"
  const hdfcDueDate = findAfterLabel(lines, /due\s+date/i, 5, (line) => {
    const m = /(\d{1,2}\s+[A-Za-z]+,?\s+\d{4})/.exec(line);
    return m ? m[1] : null;
  });

  // HDFC credit limits line: "C 3,72,000 C 3,33,794 C 1,48,800" appears ~5 lines after the label.
  const hdfcLimits = findAfterLabel(lines, /total\s+credit\s+limit/i, 7, (line) => {
    const amts = [...line.matchAll(/(?:[C₹])\s*([\d,]+(?:\.\d{1,2})?)/g)];
    if (amts.length < 2) return null;
    return {
      creditLimit:     parseNum(amts[0][1]),
      availableCredit: parseNum(amts[1][1]),
    };
  });

  return {
    statementDate: firstMatch(text, [
      /statement\s+date\s*:?\s*(\d{1,2}[-\/ ][A-Za-z]+,?\s*\d{2,4})/gi,
      /statement\s+date\s*:?\s*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
    ]),
    dueDate:
      firstMatch(text, [
        /(?:payment\s+)?due\s+date\s*:?\s*(\d{1,2}[-\/ ][A-Za-z]+,?\s*\d{2,4})/gi,
        /(?:payment\s+)?due\s+date\s*:?\s*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
        /pay\s+by\s*:?\s*(\d{1,2}[-\/ ][A-Za-z]+,?\s*\d{2,4})/gi,
      ]) || hdfcDueDate,
    totalDue:
      hdfcTotalDue ??
      firstAmount(text, [
        new RegExp(`total\\s+(?:amount\\s+)?due\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
        new RegExp(`current\\s+outstanding\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
        new RegExp(`total\\s+outstanding\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      ]),
    minimumDue:
      firstAmount(text, [
        new RegExp(`min(?:imum)?\\s+(?:amount\\s+)?due\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
        new RegExp(`mad\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      ]) ??
      firstAmountAfterLabel(lines, [
        /^MINIMUM DUE$/i,
        /^MIN(?:IMUM)?\s+AMOUNT\s+DUE$/i,
        /minimum\s+(?:amount\s+)?due/i,
        /min\s+(?:amount\s+)?due/i,
      ]),
    creditLimit:
      hdfcLimits?.creditLimit ??
      firstAmount(text, [
        new RegExp(`credit\\s+limit\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      ]),
    availableCredit:
      hdfcLimits?.availableCredit ??
      firstAmount(text, [
        new RegExp(`avail(?:able)?\\s+credit(?:\\s+limit)?\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      ]),
    totalSpend: firstAmount(text, [
      new RegExp(`total\\s+(?:spend|purchase|transaction)s?\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      // HDFC: purchases/debit is the 3rd amount on the summary totals line
      new RegExp(`purchases?[/\\\\]debit[^\\n]*(${AMT}[\\d,]+(?:\\.\\d{1,2})?){1,3}`, 'gi'),
    ]),
  };
}

export function parseLoanStatement(text) {
  return {
    outstandingPrincipal: firstAmount(text, [
      new RegExp(`outstanding\\s+(?:loan\\s+)?principal\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`principal\\s+outstanding\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`loan\\s+outstanding\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`outstanding\\s+balance\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
    ]),
    emiAmount: firstAmount(text, [
      new RegExp(`emi\\s+amount\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`monthly\\s+installment\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
    ]),
    interestComponent: firstAmount(text, [
      new RegExp(`interest\\s+(?:component|amount|charged)\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`interest\\s+portion\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
    ]),
    principalComponent: firstAmount(text, [
      new RegExp(`principal\\s+(?:component|repaid|paid)\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
      new RegExp(`principal\\s+portion\\s*:?\\s*${AMT}([\\d,]+(?:\\.\\d{1,2})?)`, 'gi'),
    ]),
    nextEmiDate: firstMatch(text, [
      /next\s+(?:emi|due)\s+date\s*:?\s*(\d{1,2}[-\/ ][A-Za-z]+[-\/ ]\d{2,4})/gi,
      /next\s+(?:emi|due)\s+date\s*:?\s*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
      /(?:due|payment)\s+date\s*:?\s*(\d{1,2}[-\/ ][A-Za-z]+[-\/ ]\d{2,4})/gi,
    ]),
    remainingEmis: firstMatch(text, [
      /remaining\s+(?:emis?|installments?)\s*:?\s*(\d+)/gi,
      /balance\s+(?:emis?|installments?)\s*:?\s*(\d+)/gi,
      /remaining\s+tenure\s*:?\s*(\d+\s+months?)/gi,
    ]),
  };
}

// KFintech (KCRA) NPS statement — single-row table:
//   No of Contributions | Total Contribution (₹) | Total Withdrawal (₹) |
//   Deductions due to Charges (₹) | Current Valuation (₹) | Notional Gain/Loss (₹)
function parseNpsTable(lines) {
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(
      /^(\d+)\s+([\d,.]+)\s+([\d,.]+)\s+([\d,.]+)\s+([\d,.]+)\s+([\d,.]+)\s*$/
    );
    if (!m) continue;
    const above = lines.slice(Math.max(0, i - 30), i).join(' ');
    if (!/current\s+valuation/i.test(above)) continue;
    return {
      totalContribution: parseNum(m[2]),
      totalWithdrawal:   parseNum(m[3]),
      charges:           parseNum(m[4]),
      currentValuation:  parseNum(m[5]),
      notionalGainLoss:  parseNum(m[6]),
    };
  }
  return null;
}

// Protean CRA (formerly NSDL) NPS "Investment Summary" table row:
//   Value of Holdings | No of Contributions | Total Contribution | Total Withdrawal | Notional Gain/Loss
function parseNpsProtean(lines) {
  // Mandatory decimals on leading amount prevent matching KFintech's count-first row.
  const ROW = /(?:₹\s*)?([\d,]+\.\d{1,2})\s+(\d+)\s+(?:₹\s*)?([\d,]+\.\d{1,2})\s+(?:₹\s*)?([\d,]+\.\d{1,2})\s+(?:₹\s*)?([\d,]+\.\d{1,2})/;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(ROW);
    if (!m) continue;
    const above = lines.slice(Math.max(0, i - 40), i).join(' ');
    if (!/investment\s+summary/i.test(above) && !/\(A\)[\s\S]*\(B\)[\s\S]*\(C\)/i.test(above)) continue;
    return {
      currentValuation:  parseNum(m[1]),
      totalContribution: parseNum(m[3]),
      totalWithdrawal:   parseNum(m[4]),
      notionalGainLoss:  parseNum(m[5]),
    };
  }
  return null;
}

export function parseNpsStatement(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const table = parseNpsTable(lines) || parseNpsProtean(lines);
  return {
    currentValuation:   table?.currentValuation   ?? null,
    totalContributions: table?.totalContribution  ?? null,
    totalWithdrawal:    table?.totalWithdrawal     ?? null,
    notionalGainLoss:   table?.notionalGainLoss    ?? null,
    statementDate: firstMatch(text, [
      // Protean: "April 01, 2026   to   July   04, 2026" — check before "as on <date>" (NAV date).
      /([A-Za-z]+\s+\d{1,2},?\s+\d{4}\s+to\s+[A-Za-z]+\s+\d{1,2},?\s+\d{4})/gi,
      /statement\s+generation\s+date\s*:?\s*([A-Za-z]+\s+\d{1,2},?\s+\d{4})/gi,
      /(?:statement\s+period|period)\s*:?\s*([A-Za-z]+\s+\d{4}\s*[-–to]+\s*[A-Za-z]+\s+\d{4})/gi,
      /(?:as\s+(?:on|of|at))\s+(\d{1,2}[-\/\s][A-Za-z]+[-\/\s]\d{2,4})/gi,
      /(?:as\s+(?:on|of|at))\s+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
    ]),
  };
}

// Extract the last-4 digits of the card/account number printed in the statement.
export function extractStatementLast4(text, accountType) {
  if (accountType === 'creditCard') {
    const m = /credit\s+card\s+no\.?\s*([0-9X]+)/i.exec(text);
    if (m) return m[1].replace(/\s/g, '').slice(-4);
    return null;
  }
  if (accountType === 'bank') {
    const inline = /a(?:ccount)?\s*(?:\/c\s*)?(?:no\.?|number)\s*[:\-]?\s*([0-9X]+)/i.exec(text);
    if (inline) return inline[1].replace(/\s/g, '').slice(-4);

    // Table-header layout (e.g. DCB): "Account Number Customer Name..." followed by "082XXXXXX7306 ..."
    const lines = text.split('\n').map((l) => l.trim());
    return findAfterLabel(lines, /\baccount\s+number\b/i, 2, (line) => {
      const m = /\b([0-9X]{6,})\b/i.exec(line);
      return m ? m[1].slice(-4) : null;
    });
  }
  return null;
}

export function hasData(report) {
  return Object.values(report).some((v) => v !== null && v !== undefined);
}
