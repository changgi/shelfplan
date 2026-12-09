import { describe, it, expect } from "vitest";
import {
  analyze, parseTable, readNumber, toCsv, gradeOf, SIGNALS, VERSION,
} from "../assets/shelfplan.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const opts = { years: 5, startYear: 2026 };
const codes = (r) => r.findings.map((f) => f.code);
const code = (r, c) => r.findings.find((f) => f.code === c);

describe("목록 읽기", () => {
  it("한국어 머리글에서 열을 찾는다", () => {
    const p = parseTable("서고,서가,단수,선반길이(m),사용(m)\nA서고,A-01,6,1.0,4.2");
    expect(p.ok).toBe(true);
    expect(p.delim).toBe(",");
    expect(p.cols.room.name).toBe("서고");
    expect(p.cols.shelf.index).toBe(3);
  });

  it("영문 머리글도 찾는다", () => {
    const p = parseTable("Room\tStack\tLevels\tShelf length (m)\tUsed (m)\nRoom A\tA-01\t6\t1.0\t4.2");
    expect(p.ok).toBe(true);
    expect(p.delim).toBe("\t");
    expect(p.cols.levels.name).toBe("Levels");
    expect(p.cols.shelf.name).toBe("Shelf length (m)");
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    const p = parseTable('서고,서가,단수,선반길이(m),사용(m)\n"A서고, 별관",A-01,6,"1,0",4.2');
    expect(p.rows[0].cells[0]).toBe("A서고, 별관");
    expect(p.rows[0].cells[3]).toBe("1,0");
  });

  it("빈 입력·모르는 머리글", () => {
    expect(parseTable("").error).toBe("empty");
    expect(parseTable("1,2,3\n4,5,6").error).toBe("header");
  });
});

describe("값 읽기", () => {
  it("숫자와 소수 쉼표", () => {
    expect(readNumber("1.0")).toMatchObject({ ok: true, value: 1 });
    expect(readNumber("1,0")).toMatchObject({ ok: true, value: 1 });
    expect(readNumber("-0.5")).toMatchObject({ ok: true, value: -0.5 });
  });

  it("단위가 붙은 값은 읽지 않고 표시한다", () => {
    expect(readNumber("4.8m")).toMatchObject({ ok: false, reason: "unit" });
    expect(readNumber("6단")).toMatchObject({ ok: false, reason: "unit" });
    expect(readNumber("")).toMatchObject({ ok: false, reason: "empty" });
  });

  it("등급 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(89.9)).toBe("B+");
    expect(gradeOf(70.3)).toBe("C");
    expect(gradeOf(59.9)).toBe("F");
  });
});

describe("표본 판정", () => {
  it("꽉 차 가는 서고 — 70.3 C", () => {
    const r = analyze(SAMPLE_BUSY_KO, opts);
    expect(r.ok).toBe(true);
    expect(r.total).toBe(20);
    expect(r.rooms.length).toBe(3);
    expect(r.score).toBeCloseTo(70.3, 1);
    expect(r.grade).toBe("C");
    expect(r.stats.saturated).toBe(4);
    expect(r.stats.fullYear).toBe(2028);
    expect(r.band).toBe("partial");
  });

  it("영문 목록도 같은 점수", () => {
    const r = analyze(SAMPLE_BUSY_EN, opts);
    expect(r.score).toBeCloseTo(70.3, 1);
    expect(r.total).toBe(20);
  });

  it("여유 있는 서고 — 100 A+", () => {
    const r = analyze(SAMPLE_CLEAN_KO, opts);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.band).toBe("ready");
    expect(analyze(SAMPLE_CLEAN_EN, opts).score).toBe(100);
  });

  it("여덟 신호가 모두 100 이하", () => {
    const r = analyze(SAMPLE_BUSY_KO, opts);
    for (const s of SIGNALS) {
      expect(r.axes[s.key]).toBeGreaterThanOrEqual(0);
      expect(r.axes[s.key]).toBeLessThanOrEqual(s.max);
    }
    const sum = SIGNALS.reduce((acc, s) => acc + r.axes[s.key], 0);
    expect(Math.abs(sum - r.score)).toBeLessThan(0.15);
  });

  it("용량·사용·사용률", () => {
    const r = analyze(SAMPLE_BUSY_KO, opts);
    const a01 = r.stacks.find((s) => s.stack === "A-01");
    expect(a01.capacity).toBe(6);
    expect(a01.used).toBe(5.9);
    expect(a01.rate).toBeCloseTo(0.983, 2);
    expect(r.stats.capacity).toBeCloseTo(110.7, 1);
    expect(r.stats.used).toBeCloseTo(88.2, 1);
  });

  it("꽉 찬 서가·하중 초과·번호 문제를 잡는다", () => {
    const r = analyze(SAMPLE_BUSY_KO, opts);
    for (const c of ["saturated", "tight", "load_over", "load_near", "full_soon", "balance",
      "stack_dup", "stack_gap", "room_variant", "value_bad", "value_missing", "growth_missing", "move"]) {
      expect(codes(r)).toContain(c);
    }
    expect(code(r, "saturated").count).toBe(4);
    expect(code(r, "load_over").count).toBe(2);
    expect(code(r, "stack_dup").count).toBe(1);
  });

  it("포화 연도와 배치 제안", () => {
    const r = analyze(SAMPLE_BUSY_KO, opts);
    const a = r.rooms.find((x) => x.name === "A서고");
    expect(a.fullYear).toBe(2028);
    expect(a.series.length).toBe(6);
    expect(a.series[0].year).toBe(2026);
    expect(r.moves.length).toBeGreaterThan(0);
    expect(r.stats.moveable + r.stats.needsMove).toBe(r.moves.filter((m) => m.need > 0).length);
  });

  it("여유 기준을 올리면 점수가 내려간다", () => {
    const loose = analyze(SAMPLE_BUSY_KO, { ...opts, tight: 0.9 });
    const strict = analyze(SAMPLE_BUSY_KO, { ...opts, tight: 0.8 });
    expect(strict.score).toBeLessThan(loose.score);
    expect(strict.stats.tight).toBeGreaterThan(loose.stats.tight);
  });

  it("예측 기간을 늘리면 곡선이 길어진다", () => {
    const short = analyze(SAMPLE_BUSY_KO, { ...opts, years: 3 });
    expect(short.rooms[0].series.length).toBe(4);
    expect(short.years).toBe(3);
  });
});

describe("작은 목록·열 누락", () => {
  const one = "서고,서가,단수,선반길이(m),사용(m),연간증가(m)\nA서고,A-01,6,1.0,6.0,0.6";

  it("한 줄짜리 목록에서 꽉 찬 서가를 잡는다", () => {
    const r = analyze(one, opts);
    expect(codes(r)).toContain("saturated");
    expect(r.axes.headroom).toBeLessThan(20);
    expect(r.stats.moveable + r.stats.needsMove).toBe(1);
  });

  it("필수 열이 없으면 missing_col", () => {
    const r = analyze("서고,서가\nA서고,A-01", opts);
    expect(r.missingCols.length).toBeGreaterThan(0);
    expect(codes(r)).toContain("missing_col");
  });
});

describe("내보내기", () => {
  it("CSV 는 모든 서가를 쓴다", () => {
    const r = analyze(SAMPLE_BUSY_KO, opts);
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split(/\r\n/);
    expect(lines.length).toBe(r.total + 1);
    expect(lines[0]).toContain("사용률(%)");
  });

  it("영문 CSV 머리글", () => {
    const csv = toCsv(analyze(SAMPLE_CLEAN_KO, opts), "en");
    expect(csv.replace(/^\ufeff/, "").split(/\r\n/)[0]).toBe("Row,Room,Stack,Levels,Shelf (m),Capacity (m),Used (m),Rate (%),Free (m),Years to full,Status");
  });

  it("표본 선택과 버전", () => {
    expect(sample("clean", "en")).toBe(SAMPLE_CLEAN_EN);
    expect(sample("busy", "ko")).toBe(SAMPLE_BUSY_KO);
    expect(VERSION).toBe("1.0.0");
  });
});
