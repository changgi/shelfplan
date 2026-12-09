/*!
 * shelfplan.js — Shelfplan 판정 엔진. 브라우저 밖으로 아무것도 보내지 않는다.
 *
 * 서가 목록(서고·서가·단수·선반 길이·사용·연간 증가·적재 중량)을 받아
 * 수용·포화·하중·재배치 여지를 여덟 신호로 판정한다.
 *   S1 여유율(20) S2 포화 시점(15) S3 적재 균형(15) S4 하중(15)
 *   S5 번호·위치(10) S6 값 품질(10) S7 성장 근거(10) S8 재배치 여지(5)
 * 화면 문구는 app.js 가, 이 파일은 셈만 한다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "headroom", max: 20, ko: "여유율", en: "Headroom" },
  { key: "saturation", max: 15, ko: "포화 시점", en: "Time to full" },
  { key: "balance", max: 15, ko: "적재 균형", en: "Balance" },
  { key: "load", max: 15, ko: "하중", en: "Load" },
  { key: "order", max: 10, ko: "번호·위치", en: "Numbering" },
  { key: "values", max: 10, ko: "값 품질", en: "Values" },
  { key: "growth", max: 10, ko: "성장 근거", en: "Growth basis" },
  { key: "move", max: 5, ko: "재배치 여지", en: "Room to move" },
];

export const FIELDS = [
  { key: "room", ko: "서고", en: "Room", need: true, aliases: ["서고", "서고명", "보존서고", "room", "area", "storageroom"] },
  { key: "stack", ko: "서가", en: "Stack", need: true, aliases: ["서가", "서가번호", "서가id", "stack", "unit", "rack", "stackid"] },
  { key: "levels", ko: "단수", en: "Levels", need: true, aliases: ["단수", "선반수", "단", "levels", "level", "shelves", "tiers"] },
  { key: "shelf", ko: "선반길이(m)", en: "Shelf length", need: true, aliases: ["선반길이", "선반길이(m)", "길이", "shelf", "length", "shelf_m", "shelflength", "lengthm", "shelfm"] },
  { key: "used", ko: "사용(m)", en: "Used", need: true, aliases: ["사용", "사용(m)", "사용량", "점유", "used", "used_m", "usedm", "usage", "occupied"] },
  { key: "growth", ko: "연간증가(m)", en: "Annual growth", need: false, aliases: ["연간증가", "연간증가(m)", "증가", "growth", "growth_m", "annualgrowth", "growthm", "yearlygrowth"] },
  { key: "load", ko: "적재중량(kg)", en: "Load", need: false, aliases: ["적재중량", "적재중량(kg)", "중량", "load", "load_kg", "loadkg", "weight", "loadweight"] },
  { key: "limit", ko: "적재한도(kg)", en: "Load limit", need: false, aliases: ["적재한도", "적재한도(kg)", "한도", "limit", "limit_kg", "loadlimit", "limitkg", "capacitykg"] },
];

const GRADES = [[95, "A+"], [90, "A"], [85, "B+"], [80, "B"], [70, "C"], [60, "D"], [0, "F"]];
export const gradeOf = (score) => GRADES.find(([min]) => score >= min)[1];
export const round1 = (v) => Math.round(v * 10) / 10;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function splitCells(line, delim) {
  const out = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cell); cell = ""; }
    else cell += ch;
  }
  out.push(cell);
  return out;
}

export function parseTable(text) {
  const raw = String(text || "").replace(/^\uFEFF/, "");
  if (!raw.trim()) return { ok: false, error: "empty" };
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  const head = lines[0];
  const counts = [[",", (head.match(/,/g) || []).length], ["\t", (head.match(/\t/g) || []).length], [";", (head.match(/;/g) || []).length]];
  counts.sort((a, b) => b[1] - a[1]);
  const delim = counts[0][1] > 0 ? counts[0][0] : ",";
  const header = splitCells(head, delim).map((s) => s.trim());
  const cols = {};
  const norm = (v) => String(v).toLowerCase().replace(/\(.*?\)/g, "").replace(/[\s_]/g, "");
  for (const f of FIELDS) {
    const keys = new Set(f.aliases.map(norm));
    const idx = header.findIndex((h) => keys.has(norm(h)));
    if (idx >= 0) cols[f.key] = { index: idx, name: header[idx] };
  }
  if (!Object.keys(cols).length) return { ok: false, error: "header", header };
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCells(lines[i], delim);
    if (cells.some((c) => c.trim() !== "")) rows.push({ row: i + 1, cells });
  }
  if (!rows.length) return { ok: false, error: "empty", header };
  return { ok: true, delim, header, cols, rows };
}

export function readNumber(value) {
  const s = String(value ?? "").trim();
  if (!s) return { ok: false, reason: "empty" };
  if (/[^0-9.,\-+\s]/.test(s)) return { ok: false, reason: "unit", raw: s };
  const n = Number(s.replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(n)) return { ok: false, reason: "nan", raw: s };
  return { ok: true, value: n };
}

const cellOf = (row, cols, key) => {
  const c = cols[key];
  if (!c) return "";
  const v = row.cells[c.index];
  return v === undefined ? "" : String(v).trim();
};

export const STACK_STATUS = (rate, tight = 0.85) => (rate >= 1 ? "over" : rate >= tight ? "tight" : rate >= Math.max(0.7, tight - 0.15) ? "watch" : "ok");

export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (!parsed.ok) return parsed;
  const cols = parsed.cols;
  const years = Math.max(1, Math.min(10, Number(opts.years) || 5));
  const startYear = Number(opts.startYear) || 2026;
  const tight = Number(opts.tight) || 0.85;
  const missingCols = FIELDS.filter((f) => f.need && !cols[f.key]).map((f) => f.key);

  const issues = [];
  const add = (code, index, field, detail = "") => issues.push({ code, index, field, detail });

  const stacks = parsed.rows.map((raw, i) => {
    const s = {
      row: raw.row,
      room: cellOf(raw, cols, "room"),
      stack: cellOf(raw, cols, "stack"),
      levelsRaw: cellOf(raw, cols, "levels"),
      shelfRaw: cellOf(raw, cols, "shelf"),
      usedRaw: cellOf(raw, cols, "used"),
      growthRaw: cellOf(raw, cols, "growth"),
      loadRaw: cellOf(raw, cols, "load"),
      limitRaw: cellOf(raw, cols, "limit"),
      issues: [],
    };
    const mark = (code, field, detail) => { add(code, i, field, detail); s.issues.push(code); };

    if (!s.room) mark("room_blank", "room");
    if (!s.stack) mark("stack_blank", "stack");

    const levels = readNumber(s.levelsRaw);
    const shelf = readNumber(s.shelfRaw);
    const used = readNumber(s.usedRaw);
    const growth = s.growthRaw ? readNumber(s.growthRaw) : { ok: false, reason: "empty" };
    const load = s.loadRaw ? readNumber(s.loadRaw) : { ok: false, reason: "empty" };
    const limit = s.limitRaw ? readNumber(s.limitRaw) : { ok: false, reason: "empty" };

    for (const [k, r, label] of [["levels", levels, "levels"], ["shelf", shelf, "shelf"], ["used", used, "used"]]) {
      if (!r.ok) mark(r.reason === "empty" ? "value_missing" : "value_bad", k, s[`${k}Raw`]);
    }
    for (const [k, r] of [["growth", growth], ["load", load], ["limit", limit]]) {
      if (s[`${k}Raw`] && !r.ok) mark("value_bad", k, s[`${k}Raw`]);
    }

    s.levels = levels.ok ? levels.value : 0;
    s.shelf = shelf.ok ? shelf.value : 0;
    s.used = used.ok ? used.value : 0;
    s.growth = growth.ok ? growth.value : null;
    s.load = load.ok ? load.value : null;
    s.limit = limit.ok ? limit.value : null;
    s.capacity = round1(s.levels * s.shelf);
    s.rate = s.capacity > 0 ? s.used / s.capacity : 0;
    s.free = round1(Math.max(0, s.capacity - s.used));
    s.status = STACK_STATUS(s.rate, tight);

    if (s.levels && (s.levels < 1 || s.levels > 12)) mark("value_bad", "levels", s.levelsRaw);
    if (s.shelf && (s.shelf < 0.5 || s.shelf > 1.5)) mark("value_bad", "shelf", s.shelfRaw);
    if (s.used < 0) mark("value_bad", "used", s.usedRaw);
    if (s.used > s.capacity && s.capacity > 0) mark("over_capacity", "used", `${s.usedRaw} > ${s.capacity}`);
    if (s.rate >= 1) mark("saturated", "used", `${Math.round(s.rate * 100)}%`);
    else if (s.rate >= tight) mark("tight", "used", `${Math.round(s.rate * 100)}%`);
    if (s.limit === null && cols.limit) mark("limit_missing", "limit");
    if (s.limit !== null && s.limit > 0 && s.load !== null) {
      s.loadRate = s.load / s.limit;
      if (s.loadRate >= 1) mark("load_over", "load", `${Math.round(s.loadRate * 100)}%`);
      else if (s.loadRate >= 0.85) mark("load_near", "load", `${Math.round(s.loadRate * 100)}%`);
    } else {
      s.loadRate = null;
    }
    if (s.growth === null) mark("growth_missing", "growth");
    else if (s.growth < 0) mark("growth_negative", "growth", s.growthRaw);
    else if (s.growth === 0) mark("growth_zero", "growth");
    else if (s.capacity > 0 && s.growth > s.capacity * 0.3) mark("growth_surge", "growth", s.growthRaw);
    s.yearsToFull = s.growth && s.growth > 0 ? round1(s.free / s.growth) : null;
    if (s.yearsToFull !== null && s.yearsToFull <= 3 && s.rate < 1) mark("full_soon", "growth", `${s.yearsToFull}`);
    return s;
  });

  // S5 번호·위치 — 서고 안에서 서가 번호가 겹치거나 건너뛰는지, 서고 이름 표기가 섞였는지
  const byRoom = new Map();
  for (const s of stacks) {
    const key = s.room.replace(/\s+/g, "");
    if (!byRoom.has(key)) byRoom.set(key, []);
    byRoom.get(key).push(s);
  }
  const roomNames = new Map();
  for (const s of stacks) {
    if (!s.room) continue;
    const key = s.room.replace(/\s+/g, "");
    if (!roomNames.has(key)) roomNames.set(key, new Set());
    roomNames.get(key).add(s.room);
  }
  for (const [, names] of roomNames) {
    if (names.size > 1) {
      const first = [...names][0];
      for (const s of stacks) {
        if (names.has(s.room) && s.room !== first) {
          add("room_variant", stacks.indexOf(s), "room", s.room);
          s.issues.push("room_variant");
        }
      }
    }
  }
  for (const [, list] of byRoom) {
    const seen = new Map();
    for (const s of list) {
      const key = s.stack.replace(/\s+/g, "").toUpperCase();
      if (!key) continue;
      if (seen.has(key)) {
        add("stack_dup", stacks.indexOf(s), "stack", s.stack);
        s.issues.push("stack_dup");
      } else seen.set(key, s);
    }
    const nums = list
      .map((s) => ({ s, n: Number((s.stack.match(/(\d+)\s*$/) || [])[1]) }))
      .filter((x) => Number.isFinite(x.n))
      .sort((a, b) => a.n - b.n);
    for (let i = 1; i < nums.length; i += 1) {
      if (nums[i].n - nums[i - 1].n > 1) {
        add("stack_gap", stacks.indexOf(nums[i].s), "stack", `${nums[i - 1].n}→${nums[i].n}`);
        nums[i].s.issues.push("stack_gap");
      }
    }
  }

  if (missingCols.length) {
    issues.push({ code: "missing_col", index: -1, field: "", detail: missingCols.join(",") });
  }

  // ── 신호별 점수
  const axes = {};
  const n = stacks.length;
  const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const has = (code) => issues.filter((x) => x.code === code).length;

  // S1 여유율
  const headroomW = stacks.map((s) => {
    if (!s.capacity) return 0;
    if (s.rate >= 1) return 1;
    if (s.rate >= tight + 0.05) return 0.8;
    if (s.rate >= tight) return 0.5;
    if (s.rate >= 0.8) return 0.25;
    return 0;
  });
  axes.headroom = round1(20 * (1 - mean(headroomW)));

  // S2 포화 시점
  const satW = stacks.map((s) => {
    if (s.yearsToFull === null) return 0;
    if (s.yearsToFull <= 1) return 1;
    if (s.yearsToFull <= 2) return 0.8;
    if (s.yearsToFull <= 3) return 0.6;
    if (s.yearsToFull <= 5) return 0.3;
    return 0;
  });
  axes.saturation = round1(15 * (1 - 0.6 * mean(satW)));

  // S3 적재 균형 — 서고 안 사용률의 흩어짐
  const balW = [];
  for (const [, list] of byRoom) {
    const rates = list.filter((s) => s.capacity > 0).map((s) => s.rate);
    if (rates.length < 2) { balW.push(0); continue; }
    const m = mean(rates);
    const sd = Math.sqrt(mean(rates.map((r) => (r - m) ** 2)));
    balW.push(clamp01((sd - 0.05) / 0.2));
  }
  axes.balance = round1(15 * (1 - 0.55 * mean(balW)));

  // S4 하중
  const loadW = stacks.map((s) => {
    if (s.loadRate === null) return 0;
    if (s.loadRate >= 1) return 1;
    if (s.loadRate >= 0.9) return 0.75;
    if (s.loadRate >= 0.85) return 0.5;
    if (s.loadRate >= 0.8) return 0.25;
    return 0;
  });
  axes.load = round1(15 * (1 - mean(loadW)));

  // S5 번호·위치 — 한 건이 한 몫(레코드 수로 나눔)
  const orderCnt = has("stack_dup") + has("stack_gap") + has("room_variant");
  axes.order = round1(Math.max(0, 10 - (orderCnt * 10) / Math.max(1, n) * 2));

  // S6 값 품질
  const valueCnt = ["value_missing", "value_bad", "over_capacity", "room_blank", "stack_blank", "limit_missing"]
    .reduce((acc, c) => acc + has(c), 0);
  axes.values = round1(Math.max(0, 10 - (valueCnt * 10) / Math.max(1, n) * 1.2));

  // S7 성장 근거
  const growthW = stacks.map((s) => {
    if (s.issues.includes("growth_surge")) return 0.7;
    if (s.issues.includes("growth_negative")) return 0.6;
    if (s.issues.includes("growth_missing")) return 0.5;
    if (s.issues.includes("growth_zero")) return 0.3;
    return 0;
  });
  axes.growth = round1(10 * (1 - mean(growthW)));

  // S8 재배치 여지 — 꽉 찬 서가의 초과분을 같은 서고의 빈 서가가 받을 수 있나
  const moveW = [];
  const moves = [];
  for (const [, list] of byRoom) {
    const tightStacks = list.filter((s) => s.rate >= tight && s.growth);
    const spare = list.filter((s) => s.rate < 0.7).reduce((acc, s) => acc + s.free, 0);
    for (const s of tightStacks) {
      const need = round1(Math.max(0, s.used + (s.growth || 0) * years - s.capacity));
      const ok = spare >= need * 1.2 && need > 0;
      moveW.push(ok ? 0.2 : 1);
      const target = list.filter((t) => t !== s && t.rate < 0.7).sort((a, b) => a.rate - b.rate)[0];
      moves.push({ from: s, to: target || null, need, ok });
    }
  }
  axes.move = round1(moveW.length ? 5 * (1 - 0.55 * mean(moveW)) : 5);

  const score = round1(SIGNALS.reduce((sum, s) => sum + axes[s.key], 0));

  // ── 발견 묶음
  const SEVERITY = {
    saturated: "high", over_capacity: "high", load_over: "high",
    full_soon: "med", tight: "med", load_near: "med", stack_dup: "med", balance: "med",
    value_missing: "med", value_bad: "med", growth_missing: "med", growth_negative: "med",
    stack_gap: "low", room_variant: "low", room_blank: "med", stack_blank: "med",
    growth_zero: "low", growth_surge: "med", limit_missing: "low", missing_col: "high", move: "low",
  };
  const grouped = new Map();
  for (const x of issues) {
    if (!grouped.has(x.code)) grouped.set(x.code, []);
    grouped.get(x.code).push(x);
  }
  // 적재 균형은 산출값에서 만든 지적
  const imbalanced = [...byRoom.entries()].filter(([, list]) => {
    const rates = list.filter((s) => s.capacity > 0).map((s) => s.rate);
    if (rates.length < 2) return false;
    const m = mean(rates);
    return Math.sqrt(mean(rates.map((r) => (r - m) ** 2))) > 0.12;
  });
  if (imbalanced.length) {
    grouped.set("balance", imbalanced.map(([, list]) => ({ code: "balance", index: stacks.indexOf(list[0]), field: "used", detail: list[0].room })));
  }
  const moveIssues = moves.filter((m) => !m.ok && m.need > 0);
  if (moveIssues.length) {
    grouped.set("move", moveIssues.map((m) => ({ code: "move", index: stacks.indexOf(m.from), field: "used", detail: m.from.stack })));
  }

  const findings = [];
  for (const [code, list] of grouped) {
    const rows = [...new Set(list.filter((x) => x.index >= 0).map((x) => stacks[x.index].row))];
    findings.push({
      code,
      severity: SEVERITY[code] || "low",
      count: list.length,
      rows,
      data: { n: list.length, sample: list.filter((x) => x.detail).slice(0, 3).map((x) => x.detail) },
    });
  }
  findings.sort((a, b) => {
    const order = { high: 0, med: 1, low: 2 };
    return order[a.severity] - order[b.severity] || b.count - a.count;
  });

  // ── 서고별 집계와 5년 흐름
  const rooms = [];
  for (const [key, list] of byRoom) {
    const capacity = round1(list.reduce((a, s) => a + s.capacity, 0));
    const used = round1(list.reduce((a, s) => a + s.used, 0));
    const growth = round1(list.reduce((a, s) => a + (s.growth || 0), 0));
    const name = [...new Set(list.map((s) => s.room))].sort((a, b) => a.length - b.length)[0];
    const series = [];
    for (let y = 0; y <= years; y += 1) {
      series.push({ year: startYear + y, used: round1(used + growth * y), capacity });
    }
    rooms.push({ key, name, stacks: list, capacity, used, growth, rate: capacity ? used / capacity : 0, series,
      fullYear: growth > 0 && used < capacity ? Math.ceil(startYear + (capacity - used) / growth) : (used >= capacity ? startYear : null) });
  }
  rooms.sort((a, b) => a.name.localeCompare(b.name));

  const totalCap = round1(stacks.reduce((a, s) => a + s.capacity, 0));
  const totalUsed = round1(stacks.reduce((a, s) => a + s.used, 0));
  const high = findings.filter((f) => f.severity === "high").length;
  const band = score >= 95 && high === 0 ? "ready" : score >= 70 ? "partial" : "poor";

  return {
    ok: true,
    total: n,
    years,
    startYear,
    tight,
    ruleDate: RULE_DATE,
    version: VERSION,
    cols,
    missingCols,
    stacks,
    rooms,
    moves,
    axes,
    score,
    grade: gradeOf(score),
    findings,
    stats: {
      problemStacks: stacks.filter((s) => s.issues.length > 0).length,
      problems: issues.filter((x) => x.index >= 0).length + moveIssues.length,
      highCount: findings.filter((f) => f.severity === "high").length,
      medCount: findings.filter((f) => f.severity === "med").length,
      lowCount: findings.filter((f) => f.severity === "low").length,
      saturated: stacks.filter((s) => s.rate >= 1).length,
      tight: stacks.filter((s) => s.rate >= tight && s.rate < 1).length,
      tightPct: tight,
      loadOver: stacks.filter((s) => s.loadRate !== null && s.loadRate >= 1).length,
      capacity: totalCap,
      used: totalUsed,
      rate: totalCap ? totalUsed / totalCap : 0,
      growth: round1(stacks.reduce((a, s) => a + (s.growth || 0), 0)),
      fullYear: rooms.reduce((acc, r) => (r.fullYear && (!acc || r.fullYear < acc) ? r.fullYear : acc), null),
      moveable: moves.filter((m) => m.ok).length,
      needsMove: moveIssues.length,
    },
    fields: FIELDS.map((f) => ({
      key: f.key,
      ko: f.ko,
      en: f.en,
      present: Boolean(cols[f.key]),
      filled: stacks.filter((s) => (s[`${f.key}Raw`] ?? "") !== "").length,
      problems: new Set(issues.filter((x) => x.field === f.key).map((x) => x.index)).size,
    })),
    band,
  };
}

export function toCsv(result, lang = "ko") {
  const ko = lang !== "en";
  const head = ko
    ? ["행", "서고", "서가", "단수", "선반길이(m)", "용량(m)", "사용(m)", "사용률(%)", "여유(m)", "포화까지(년)", "상태"]
    : ["Row", "Room", "Stack", "Levels", "Shelf (m)", "Capacity (m)", "Used (m)", "Rate (%)", "Free (m)", "Years to full", "Status"];
  const label = { over: ko ? "초과" : "over", tight: ko ? "빠듯" : "tight", watch: ko ? "주의" : "watch", ok: ko ? "여유" : "ok" };
  const lines = [head.join(",")];
  for (const s of result.stacks) {
    const cells = [s.row, s.room, s.stack, s.levels, s.shelf, s.capacity, s.used,
      Math.round(s.rate * 100), s.free, s.yearsToFull ?? "", label[s.status]];
    lines.push(cells.map((c) => {
      const str = String(c ?? "");
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(","));
  }
  return "\ufeff" + lines.join("\r\n") + "\r\n";
}
