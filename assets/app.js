/*!
 * app.js — Shelfplan 화면. 셈은 shelfplan.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, SIGNALS, FIELDS, VERSION, RULE_DATE } from "./shelfplan.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let roomFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const pct = (v) => `${Math.round(v * 100)}%`;
const yr = (v) => (EN ? `${d1(v)}y` : `${d1(v)}년`);

const T = {
  ko: {
    ready: (s) => `서가 ${NF.format(s.total)}개 · 서고 ${NF.format(s.rooms)}곳 · ${s.startYear}~${s.startYear + s.years}년 · ${s.years}년 예측`,
    empty: "목록을 기다리는 중입니다.",
    noDoc: "판정할 목록이 없습니다.",
    badHeader: (h) => `머리글에서 아는 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    emptyTable: "표에 읽을 행이 없습니다.",
    missingCols: (c) => `필수 열이 없습니다: ${c}`,
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "기준을 벗어난 서가를 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    field: FIELDS.reduce((o, f) => ({ ...o, [f.key]: f.ko }), {}),
    code: {
      saturated: {
        title: () => "서가가 꽉 찼습니다",
        text: (d) => `${NF.format(d.n)}개 서가가 용량의 100%를 넘었습니다. 새 기록물을 넣을 자리가 없어 임시 적재가 시작됩니다.`,
      },
      tight: {
        title: () => "여유가 15% 아래입니다",
        text: (d) => `${NF.format(d.n)}개 서가가 85%를 넘었습니다(예: ${d.sample.join(", ") || "—"}). 다음 이관을 받기 전에 자리를 만들어야 합니다.`,
      },
      over_capacity: {
        title: () => "사용이 용량을 넘습니다",
        text: (d) => `${NF.format(d.n)}개 서가의 사용 길이가 용량보다 큽니다(예: ${d.sample.join(", ") || "—"}). 단수나 선반 길이를 잘못 적었거나, 선반 밖에 적재한 것입니다.`,
      },
      full_soon: {
        title: () => "3년 안에 참니다",
        text: (d) => `${NF.format(d.n)}개 서가가 지금 증가율이면 3년 안에 찹니다(포화까지 ${d.sample.join(", ")}년).`,
      },
      balance: {
        title: () => "서고 안에서 치우쳤습니다",
        text: (d) => `${NF.format(d.n)}곳의 서고에서 서가 사용률이 고르지 않습니다(예: ${d.sample.join(", ")}). 한 서가만 꽉 차고 다른 서가는 비어 있으면 재배치로 공간을 벌 수 있습니다.`,
      },
      load_over: {
        title: () => "적재 한도를 넘었습니다",
        text: (d) => `${NF.format(d.n)}개 서가의 적재 중량이 한도를 넘었습니다(예: ${d.sample.join(", ") || "—"}). 서가 변형과 낙하 위험이 있으니 무거운 상자를 아래 단으로 옮기세요.`,
      },
      load_near: {
        title: () => "적재 한도에 가깝습니다",
        text: (d) => `${NF.format(d.n)}개 서가가 한도의 85%를 넘었습니다(예: ${d.sample.join(", ") || "—"}).`,
      },
      move: {
        title: () => "옮길 곳이 없습니다",
        text: (d) => `${NF.format(d.n)}개 서가의 초과분을 같은 서고의 빈 서가가 받을 수 없습니다(예: ${d.sample.join(", ") || "—"}). 서고 사이 이동이나 신규 서가를 검토해야 합니다.`,
      },
      stack_dup: {
        title: () => "서가 번호가 겹칩니다",
        text: (d) => `${NF.format(d.n)}개 서가 번호가 같은 서고 안에서 반복됩니다(예: ${d.sample.join(", ") || "—"}). 목록이 두 번 적재되었는지 확인하세요.`,
      },
      stack_gap: {
        title: () => "서가 번호가 건너뜁니다",
        text: (d) => `${NF.format(d.n)}개 서가 번호가 앞 번호에서 건너뜁니다(예: ${d.sample.join(", ") || "—"}). 빠진 서가는 다른 서고로 옮겨졌거나 목록에서 누락된 것입니다.`,
      },
      room_variant: {
        title: () => "서고 이름 표기가 섞였습니다",
        text: (d) => `${NF.format(d.n)}개 행의 서고 이름이 같은 서고의 다른 표기입니다(예: ${d.sample.join(", ") || "—"}). 집계가 둘로 갈라집니다.`,
      },
      room_blank: {
        title: () => "서고 이름이 비었습니다",
        text: (d) => `${NF.format(d.n)}개 행에 서고가 없습니다. 어느 서고인지 모르는 서가는 배치를 계산할 수 없습니다.`,
      },
      stack_blank: {
        title: () => "서가 번호가 비었습니다",
        text: (d) => `${NF.format(d.n)}개 행에 서가 번호가 없습니다.`,
      },
      value_missing: {
        title: () => "값이 비었습니다",
        text: (d) => `${NF.format(d.n)}개 칸이 비어 있습니다(예: ${d.sample.join(", ") || "—"}). 단수·선반 길이·사용이 없으면 용량과 사용률을 셀 수 없습니다.`,
      },
      value_bad: {
        title: () => "값을 읽지 못했습니다",
        text: (d) => `${NF.format(d.n)}개 칸이 숫자로 읽히지 않거나 범위를 벗어났습니다(예: ${d.sample.join(", ") || "—"}). 단위를 지우고 숫자만 적으세요.`,
      },
      limit_missing: {
        title: () => "적재 한도가 없습니다",
        text: (d) => `${NF.format(d.n)}개 서가에 한도가 없어 무게를 판정하지 못했습니다.`,
      },
      growth_missing: {
        title: () => "연간 증가가 없습니다",
        text: (d) => `${NF.format(d.n)}개 서가에 연간 증가가 없어 포화 시점을 계산하지 못했습니다. 지난해와 재작년 사용을 빼서 적으세요.`,
      },
      growth_zero: {
        title: () => "증가가 0으로 적혔습니다",
        text: (d) => `${NF.format(d.n)}개 서가의 증가가 0입니다. 실제로 늘지 않는 서가인지, 아직 재어 보지 않은 것인지 확인하세요.`,
      },
      growth_negative: {
        title: () => "증가가 음수입니다",
        text: (d) => `${NF.format(d.n)}개 서가의 증가가 음수입니다(예: ${d.sample.join(", ") || "—"}). 폐기·이관으로 줄었는지 확인하고, 줄었다면 그 근거를 남기세요.`,
      },
      growth_surge: {
        title: () => "증가가 급합니다",
        text: (d) => `${NF.format(d.n)}개 서가의 연간 증가가 용량의 30%를 넘습니다(예: ${d.sample.join(", ") || "—"}). 일시적인 이관인지 확인하세요.`,
      },
      missing_col: {
        title: () => "필수 열이 없습니다",
        text: (d) => `이 목록에 ${d.cols} 열이 없습니다. 없는 열은 판정하지 못하고, 그 사실을 보고서에 적습니다.`,
      },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 사람이 확인할 몫입니다.",
    fixNote: (n) => `확인 ${NF.format(n)}건`,
    next: {
      headroom: "꽉 찬 서가의 기록물을 같은 서고의 빈 서가로 옮기고, 임시 적재분을 먼저 정리하세요. 새 이관은 자리를 만든 뒤에 받으세요.",
      saturation: "포화 연도가 가장 이른 서고부터 증설·이관 계획을 세우세요. 증가율이 그대로면 어느 해에 참는지가 예산 요청의 근거가 됩니다.",
      balance: "한 서고 안에서 사용률이 낮은 서가로 옮겨 공간을 고르게 쓰세요. 이동 거리와 기록물 무게를 함께 보세요.",
      load: "무거운 상자를 아래 단으로 내리고, 한도를 넘은 서가는 즉시 덜어내세요. 서가 변형은 되돌리기 어렵습니다.",
      order: "겹친 서가 번호와 빠진 번호를 원본 대장과 맞추고, 서고 이름 표기를 하나로 통일하세요.",
      values: "단위를 지우고 숫자만 적으세요(예: 1.0, 4.8). 범위를 벗어난 단수·선반 길이는 실제 서가를 다시 재어 확인하세요.",
      growth: "지난해와 재작년 사용 길이를 빼서 연간 증가를 적으세요. 증가가 0인 서가는 왜 늘지 않는지 한 줄 남기세요.",
      move: "같은 서고 안에서 받을 곳이 없으면 서고 사이 이동, 압축 서가, 신규 서가 가운데 하나를 정해야 합니다.",
    },
    report: (r) => {
      const L = [];
      const codes = (list) => r.findings.filter((f) => list.includes(f.code)).reduce((s, f) => s + f.count, 0);
      L.push(`서가 ${NF.format(r.total)}개(서고 ${NF.format(r.rooms.length)}곳, ${r.startYear}~${r.startYear + r.years}년 예측)를 여덟 신호로 판정했습니다.`);
      L.push(`용량은 ${d1(r.stats.capacity)}m, 사용은 ${d1(r.stats.used)}m로 전체 사용률 ${pct(r.stats.rate)}이고, 꽉 찬 서가 ${NF.format(r.stats.saturated)}개·85% 넘은 서가 ${NF.format(r.stats.tight)}개입니다.`);
      L.push(`연간 증가는 ${d1(r.stats.growth)}m이며, 지금 증가율이 이어지면 가장 이른 서고가 ${r.stats.fullYear || "—"}년에 찹니다. 하중 한도를 넘은 서가는 ${NF.format(r.stats.loadOver)}개입니다.`);
      L.push(`꽉 찬 서가 가운데 ${NF.format(r.stats.moveable)}개는 같은 서고 안에서 옮길 자리가 있고, ${NF.format(r.stats.needsMove)}개는 없습니다.`);
      L.push(`판정은 ${r.score.toFixed(1)}점 ${r.grade}이며, 여덟 신호는 ${SIGNALS.map((s) => `${EN ? s.en : s.ko} ${r.axes[s.key]}/${s.max}`).join(" · ")}입니다.`);
      L.push(`포화 연도는 지금의 증가율이 그대로 이어진다고 가정한 값입니다. 선반 위 무게 배분, 서고 바닥 하중, 서가 노후는 보지 못합니다.${r.missingCols.length ? ` 필수 열 ${r.missingCols.length}개가 없어 그 신호는 판정하지 못했습니다.` : ""}`);
      return L;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 5MB보다 큽니다. 필요한 부분만 잘라 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    chartEmpty: "보여 줄 서가가 없습니다.",
    chartNote: (a, b) => `${NF.format(a)} / ${NF.format(b)}서가`,
    tableEmpty: "표에 넣을 서가가 없습니다.",
    horizonNote: (r) => `${r.startYear}~${r.startYear + r.years}년 · 예측 ${NF.format(r.years)}년`,
    moveNote: (n) => `${NF.format(n)}건`,
    moveEmpty: "꽉 찬 서가의 초과분을 받을 빈 서가가 없습니다.",
    moveNone: "85%를 넘은 서가가 없어 배치를 계산할 필요가 없습니다.",
    moveTableEmpty: "계산할 서가가 없습니다.",
    verdict: { over: "초과", tight: "빠듯", watch: "주의", ok: "여유", yes: "가능", no: "불가" },
    fillLabel: (v) => `${v}% 기준`,
    band: {
      ready: "이대로 써도 되는 서고 — 남은 것은 사람이 확인할 몫",
      partial: "손볼 서가가 있음 — 포화가 이른 곳부터",
      poor: "먼저 볼 자리 많음 — 꽉 찬 서가와 하중부터",
    },
  },
  en: {
    ready: (s) => `${NF.format(s.total)} stacks · ${NF.format(s.rooms)} rooms · ${s.startYear}–${s.startYear + s.years} · ${s.years}-year horizon`,
    empty: "Waiting for a list.",
    noDoc: "No list to judge.",
    badHeader: (h) => `No known column in the header. Header now: ${h || "none"}`,
    emptyTable: "The table has no rows to read.",
    missingCols: (c) => `Required columns missing: ${c}`,
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No stack was found outside the limits. What remains is for a person to check.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    field: FIELDS.reduce((o, f) => ({ ...o, [f.key]: f.en }), {}),
    code: {
      saturated: {
        title: () => "Stack is full",
        text: (d) => `${NF.format(d.n)} stacks are at or over capacity. Nothing can go in without temporary stacking.`,
      },
      tight: {
        title: () => "Less than 15% free",
        text: (d) => `${NF.format(d.n)} stacks are above 85% (e.g. ${d.sample.join(", ") || "—"}). Space must be made before the next transfer.`,
      },
      over_capacity: {
        title: () => "Used exceeds capacity",
        text: (d) => `${NF.format(d.n)} stacks use more length than they hold (e.g. ${d.sample.join(", ") || "—"}). A level or length is mistyped, or records sit outside the shelves.`,
      },
      full_soon: {
        title: () => "Full within three years",
        text: (d) => `${NF.format(d.n)} stacks fill within three years at the current rate (${d.sample.join(", ")} years).`,
      },
      balance: {
        title: () => "Uneven within a room",
        text: (d) => `${NF.format(d.n)} rooms have uneven stack use (e.g. ${d.sample.join(", ")}). One full stack beside an empty one is space a rearrangement can recover.`,
      },
      load_over: {
        title: () => "Over the load limit",
        text: (d) => `${NF.format(d.n)} stacks carry more weight than their limit (e.g. ${d.sample.join(", ") || "—"}). Shelves can deform or fall; move heavy boxes to lower levels.`,
      },
      load_near: {
        title: () => "Near the load limit",
        text: (d) => `${NF.format(d.n)} stacks are above 85% of their load limit (e.g. ${d.sample.join(", ") || "—"}).`,
      },
      move: {
        title: () => "Nowhere to move",
        text: (d) => `${NF.format(d.n)} full stacks cannot be relieved within their own room (e.g. ${d.sample.join(", ") || "—"}). A move between rooms or a new stack is needed.`,
      },
      stack_dup: {
        title: () => "Stack numbers collide",
        text: (d) => `${NF.format(d.n)} stack numbers repeat within a room (e.g. ${d.sample.join(", ") || "—"}). Check whether the list was loaded twice.`,
      },
      stack_gap: {
        title: () => "Stack numbers skip",
        text: (d) => `${NF.format(d.n)} stack numbers skip a number (e.g. ${d.sample.join(", ") || "—"}). The missing stack moved or is left out of the list.`,
      },
      room_variant: {
        title: () => "Room names differ",
        text: (d) => `${NF.format(d.n)} rows use another spelling of the same room (e.g. ${d.sample.join(", ") || "—"}). The count splits in two.`,
      },
      room_blank: {
        title: () => "No room",
        text: (d) => `${NF.format(d.n)} rows have no room. A stack with no room cannot be placed.`,
      },
      stack_blank: {
        title: () => "No stack number",
        text: (d) => `${NF.format(d.n)} rows have no stack number.`,
      },
      value_missing: {
        title: () => "Values are empty",
        text: (d) => `${NF.format(d.n)} cells are empty (e.g. ${d.sample.join(", ") || "—"}). Without levels, length and use, capacity and rate cannot be counted.`,
      },
      value_bad: {
        title: () => "Values not read",
        text: (d) => `${NF.format(d.n)} cells are not numbers or are out of range (e.g. ${d.sample.join(", ") || "—"}). Remove the unit and keep the number.`,
      },
      limit_missing: {
        title: () => "No load limit",
        text: (d) => `${NF.format(d.n)} stacks have no limit, so weight could not be judged.`,
      },
      growth_missing: {
        title: () => "No annual growth",
        text: (d) => `${NF.format(d.n)} stacks have no annual growth, so time to full could not be counted. Subtract last year and the year before from the use.`,
      },
      growth_zero: {
        title: () => "Growth written as zero",
        text: (d) => `${NF.format(d.n)} stacks show zero growth. Check whether they truly do not grow or were never measured.`,
      },
      growth_negative: {
        title: () => "Growth is negative",
        text: (d) => `${NF.format(d.n)} stacks show negative growth (e.g. ${d.sample.join(", ") || "—"}). Confirm whether destruction or transfer reduced them, and keep the reason.`,
      },
      growth_surge: {
        title: () => "Growth is steep",
        text: (d) => `${NF.format(d.n)} stacks grow by more than 30% of capacity a year (e.g. ${d.sample.join(", ") || "—"}). Check whether it is a one-off transfer.`,
      },
      missing_col: {
        title: () => "Required column missing",
        text: (d) => `This list has no ${d.cols} column. That signal cannot be judged, and the report says so.`,
      },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is for a person to check.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      headroom: "Move records from full stacks into free ones in the same room and clear temporary stacking first. Take the next transfer only after space is made.",
      saturation: "Plan extension or transfer for the room that fills first. If the rate holds, the year it fills is the basis of the budget request.",
      balance: "Shift records to the least used stacks in the room to even out space. Watch travel distance and box weight.",
      load: "Move heavy boxes to lower levels and unload any stack over its limit at once. Shelf deformation is hard to undo.",
      order: "Reconcile colliding and skipped stack numbers with the source ledger, and settle on one spelling for each room name.",
      values: "Remove units and keep numbers (e.g. 1.0, 4.8). Re-measure stacks whose levels or length fall outside the range.",
      growth: "Write annual growth by subtracting last year and the year before from the use. For a stack that does not grow, add a line saying why.",
      move: "When no place in the same room can take the overflow, choose between a move across rooms, compact shelving and a new stack.",
    },
    report: (r) => {
      const L = [];
      L.push(`${NF.format(r.total)} stacks (${NF.format(r.rooms.length)} rooms, ${r.startYear}–${r.startYear + r.years}) were judged against eight signals.`);
      L.push(`Capacity is ${d1(r.stats.capacity)}m and use ${d1(r.stats.used)}m, ${pct(r.stats.rate)} in all; ${NF.format(r.stats.saturated)} stacks are full and ${NF.format(r.stats.tight)} are above 85%.`);
      L.push(`Annual growth is ${d1(r.stats.growth)}m, and at that rate the first room fills in ${r.stats.fullYear || "—"}. ${NF.format(r.stats.loadOver)} stacks are over their load limit.`);
      L.push(`Of the full stacks, ${NF.format(r.stats.moveable)} can be relieved within their room and ${NF.format(r.stats.needsMove)} cannot.`);
      L.push(`The verdict is ${r.score.toFixed(1)} ${r.grade}: ${SIGNALS.map((s) => `${s.en} ${r.axes[s.key]}/${s.max}`).join(" · ")}.`);
      L.push(`Time to full assumes today's growth continues. Weight distribution on a shelf, floor loading in the room and the age of the shelving are not seen here.${r.missingCols.length ? ` Without ${r.missingCols.length} required columns those signals could not be judged.` : ""}`);
      return L;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 5 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    chartEmpty: "No stack to show.",
    chartNote: (a, b) => `${NF.format(a)} / ${NF.format(b)} stacks`,
    tableEmpty: "No stack to show.",
    horizonNote: (r) => `${r.startYear}–${r.startYear + r.years} · ${NF.format(r.years)}-year horizon`,
    moveNote: (n) => `${NF.format(n)} cases`,
    moveEmpty: "No free stack in the room can take the overflow.",
    moveNone: "No stack is above 85%, so no rearrangement is needed.",
    moveTableEmpty: "No stack to calculate.",
    verdict: { over: "Over", tight: "Tight", watch: "Watch", ok: "Free", yes: "Possible", no: "No" },
    fillLabel: (v) => `${v}% limit`,
    band: {
      ready: "A store you can use as it is — what remains is for a person to check",
      partial: "Stacks to work on — start where it fills first",
      poor: "Many places to look first — full stacks and load",
    },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;
const fieldName = (key) => t.field[key] || key;
const statusName = (s) => t.verdict[s] || s;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-stacks"]) $(id).textContent = "0";
  for (const id of ["#k-cap", "#k-used", "#k-rate"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#stack-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#stack-table tbody").innerHTML = "";
  $("#move-table tbody").innerHTML = "";
  $("#stacks-note").textContent = "—";
  $("#horizon-note").textContent = "—";
  $("#move-note").textContent = "—";
  $("#move-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {
    years: $("#years-select").value,
    startYear: $("#start-input").value,
    tight: Number($("#fill-select").value) / 100,
  });
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader(r.header ? r.header.join(", ") : "");
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  const missing = r.missingCols.map(fieldName).join(", ");
  $("#input-status").textContent = missing ? t.missingCols(missing) : t.ready({ total: r.total, rooms: r.rooms.length, startYear: r.startYear, years: r.years });
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = SIGNALS.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRoomFilter(r);
  renderStackChart(r);
  renderStackTable(r);
  renderRoomChart(r);
  renderMoves(r);
  renderKpis(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingData(f, r) {
  return { ...f.data, cols: r.missingCols.map(fieldName).join(", "), years: r.years, startYear: r.startYear };
}
function findingTitle(code, data) {
  const c = t.code[code];
  return c ? c.title(data) : code;
}
function findingText(code, data) {
  const c = t.code[code];
  return c ? c.text(data) : "";
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const data = findingData(f, r);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = findingTitle(f.code, data);
    head.appendChild(h);
    if (f.rows && f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}행` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = findingText(f.code, data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRoomFilter(r) {
  const seg = $('.segmented[aria-label="서고 필터"], .segmented[aria-label="Room filter"]');
  if (!seg) return;
  seg.innerHTML = "";
  const make = (key, label) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "seg2";
    b.dataset.room = key;
    b.setAttribute("aria-pressed", String(roomFilter === key));
    b.textContent = label;
    b.addEventListener("click", () => {
      roomFilter = key;
      renderRoomFilter(state);
      if (state && state.ok !== false) renderStackChart(state);
    });
    seg.appendChild(b);
  };
  make("all", EN ? "All rooms" : "전체 서고");
  for (const room of r.rooms) make(room.key, room.name);
  if (!r.rooms.some((x) => x.key === roomFilter)) roomFilter = "all";
}

function renderStackChart(r) {
  const box = $("#stack-chart");
  box.innerHTML = "";
  const rows = r.stacks.filter((s) => roomFilter === "all" || s.room.replace(/\s+/g, "") === roomFilter);
  $("#stacks-note").textContent = t.chartNote(rows.length, r.total);
  if (!rows.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.chartEmpty;
    box.appendChild(p);
    return;
  }
  const max = Math.max(1, ...rows.map((s) => Math.max(s.rate, 1)));
  for (const s of rows) {
    const row = document.createElement("div");
    row.className = "srow";
    row.dataset.status = s.status;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = s.stack || "—";
    name.title = `${s.room} ${s.stack}`;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    const fillRate = Math.min(1, s.rate);
    fill.style.width = `${(fillRate / (max > 1 ? max : 1)) * 100}%`;
    const over = document.createElement("b");
    over.className = "srow__over";
    if (s.rate > 1) {
      over.style.left = `${(1 / max) * 100}%`;
      over.style.width = `${((Math.min(s.rate, 1.4) - 1) / max) * 100}%`;
    } else {
      over.style.width = "0%";
    }
    track.append(fill, over);
    if (max > 1) {
      const cap = document.createElement("u");
      cap.className = "srow__cap";
      cap.style.left = `${(1 / max) * 100}%`;
      track.appendChild(cap);
    }
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${pct(s.rate)} · ${d1(s.used)}/${d1(s.capacity)}m`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderStackTable(r) {
  const tb = $("#stack-table tbody");
  tb.innerHTML = "";
  if (!r.stacks.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 11;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const s of r.stacks) {
    const tr = document.createElement("tr");
    const cells = [
      s.room || "—", s.stack || "—", s.levels || "—", `${d1(s.capacity)}m`, `${d1(s.used)}m`, pct(s.rate),
      `${d1(s.free)}m`, s.growth === null ? "—" : `${d1(s.growth)}m`, s.yearsToFull === null ? "—" : yr(s.yearsToFull),
      s.loadRate === null ? "—" : pct(s.loadRate),
    ];
    for (const [i, v] of cells.entries()) {
      const td = document.createElement("td");
      if (i === 0 || i === 1) td.className = "name";
      else td.className = "num";
      td.textContent = String(v);
      tr.appendChild(td);
    }
    const td = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = s.status === "over" ? "over" : s.status === "tight" ? "tight" : s.status === "watch" ? "many" : "met";
    chip.textContent = statusName(s.status);
    td.appendChild(chip);
    tr.appendChild(td);
    tb.appendChild(tr);
  }
}

function renderRoomChart(r) {
  const box = $("#room-chart");
  box.innerHTML = "";
  $("#horizon-note").textContent = t.horizonNote(r);
  const rooms = r.rooms;
  if (!rooms.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.chartEmpty;
    box.appendChild(p);
    return;
  }
  const maxUsed = Math.max(1, ...rooms.flatMap((x) => x.series.map((p) => Math.max(p.used, p.capacity))));
  const W = 720;
  const H = 220;
  const L = 56;
  const R = 16;
  const TP = 14;
  const B = 34;
  const years = r.years;
  const x = (i) => L + (i / Math.max(1, years)) * (W - L - R);
  const y = (v) => TP + (1 - v / (maxUsed * 1.08)) * (H - TP - B);

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Used and capacity by room over the horizon" : "서고별 사용과 용량");
  svg.classList.add("trend-svg");

  for (const v of [0, maxUsed * 0.5, maxUsed]) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", L); line.setAttribute("x2", W - R);
    line.setAttribute("y1", y(v)); line.setAttribute("y2", y(v));
    line.setAttribute("class", "trend-grid");
    svg.appendChild(line);
    const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
    txt.setAttribute("x", L - 8); txt.setAttribute("y", y(v) + 4);
    txt.setAttribute("text-anchor", "end");
    txt.setAttribute("class", "trend-label");
    txt.textContent = `${Math.round(v)}`;
    svg.appendChild(txt);
  }
  for (let i = 0; i <= years; i += 1) {
    const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
    txt.setAttribute("x", x(i)); txt.setAttribute("y", H - 12);
    txt.setAttribute("text-anchor", i === 0 ? "start" : i === years ? "end" : "middle");
    txt.setAttribute("class", "trend-label");
    txt.textContent = String(r.startYear + i);
    svg.appendChild(txt);
  }

  const COLORS = ["#22304d", "#a13f26", "#3f7a66", "#7d6208", "#5a4a7a", "#2c5257"];
  rooms.forEach((room, ri) => {
    const col = COLORS[ri % COLORS.length];
    const cap = document.createElementNS("http://www.w3.org/2000/svg", "line");
    cap.setAttribute("x1", L); cap.setAttribute("x2", W - R);
    cap.setAttribute("y1", y(room.capacity)); cap.setAttribute("y2", y(room.capacity));
    cap.setAttribute("stroke", col);
    cap.setAttribute("stroke-width", "1.4");
    cap.setAttribute("stroke-dasharray", "6 5");
    cap.setAttribute("opacity", "0.75");
    svg.appendChild(cap);

    const pts = room.series.map((p, i) => `${x(i).toFixed(1)},${y(Math.min(p.used, maxUsed * 1.05)).toFixed(1)}`);
    const pl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    pl.setAttribute("points", pts.join(" "));
    pl.setAttribute("fill", "none");
    pl.setAttribute("stroke", col);
    pl.setAttribute("stroke-width", "2.4");
    pl.setAttribute("stroke-linejoin", "round");
    pl.setAttribute("stroke-linecap", "round");
    pl.setAttribute("vector-effect", "non-scaling-stroke");
    svg.appendChild(pl);
    const last = room.series[room.series.length - 1];
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", x(years)); dot.setAttribute("cy", y(Math.min(last.used, maxUsed * 1.05)));
    dot.setAttribute("r", "4");
    dot.setAttribute("fill", col);
    svg.appendChild(dot);
    const lbl = document.createElementNS("http://www.w3.org/2000/svg", "text");
    lbl.setAttribute("x", x(years) + 6);
    lbl.setAttribute("y", y(Math.min(last.used, maxUsed * 1.05)) + 4);
    lbl.setAttribute("class", "trend-label");
    lbl.textContent = room.name;
    svg.appendChild(lbl);
  });

  box.appendChild(svg);
  const legend = document.createElement("ul");
  legend.className = "legend legend--inline";
  rooms.forEach((room, ri) => {
    const li = document.createElement("li");
    const i = document.createElement("i");
    i.style.background = COLORS[ri % COLORS.length];
    li.append(i, document.createTextNode(`${room.name} ${pct(room.rate)}`));
    legend.appendChild(li);
  });
  box.appendChild(legend);
}

function renderMoves(r) {
  const tb = $("#move-table tbody");
  tb.innerHTML = "";
  const cases = r.moves.filter((x) => x.need > 0);
  $("#move-note").textContent = t.moveNote(cases.length);
  if (!cases.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = r.stats.tight + r.stats.saturated === 0 ? t.moveNone : t.moveTableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    $("#move-hint").textContent = r.stats.tight + r.stats.saturated === 0 ? t.moveNone : t.moveTableEmpty;
    return;
  }
  for (const c of cases) {
    const tr = document.createElement("tr");
    const cells = [c.from.room, c.from.stack, `${d1(c.need)}m`, c.to ? c.to.stack : "—", c.to ? `${d1(c.to.free)}m` : "—"];
    for (const v of cells) {
      const td = document.createElement("td");
      td.textContent = String(v);
      tr.appendChild(td);
    }
    const td = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = c.ok ? "met" : "orphan";
    chip.textContent = c.ok ? t.verdict.yes : t.verdict.no;
    td.appendChild(chip);
    tr.appendChild(td);
    tb.appendChild(tr);
  }
  $("#move-hint").textContent = r.stats.needsMove
    ? `${t.moveEmpty} (${NF.format(r.stats.needsMove)})`
    : t.moveEmpty;
}

function renderKpis(r) {
  $("#k-stacks").textContent = NF.format(r.total);
  $("#k-cap").textContent = `${d1(r.stats.capacity)}m`;
  $("#k-used").textContent = `${d1(r.stats.used)}m`;
  $("#k-rate").textContent = pct(r.stats.rate);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const li = document.createElement("li");
    const data = findingData(f, r);
    li.textContent = `${findingTitle(f.code, data)} — ${findingText(f.code, data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.stats.problems);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#years-select").addEventListener("change", run);
  $("#start-input").addEventListener("change", run);
  $("#fill-select").addEventListener("change", run);

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Shelf capacity verdict" : "서가 수용 판정"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("shelfplan-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("shelfplan-stacks.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy", false);
