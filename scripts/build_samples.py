#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 서가 목록 두 벌을 만든다 — 꽉 차 가는 서고 / 여유 있는 서고.

같은 값을 한국어·영어 머리글·이름으로 두 번 쓴다(판정은 언어와 무관하게 같다).
기관·서고·서가는 모두 가상(한빛기록원 성남서고)이며, 난수는 고정 시드라 다시 돌려도 같다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import csv
import io
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

KO_HEAD = ["서고", "서가", "단수", "선반길이(m)", "사용(m)", "연간증가(m)", "적재중량(kg)", "적재한도(kg)"]
EN_HEAD = ["Room", "Stack", "Levels", "Shelf length (m)", "Used (m)", "Annual growth (m)", "Load (kg)", "Load limit (kg)"]

# (서고, 서가, 단수, 선반길이, 사용, 연간증가, 적재중량, 적재한도)
BUSY = [
    ("A서고", "A-01", "6", "1.0", "5.9", "0.6", "780", "900"),
    ("A서고", "A-02", "6", "1.0", "4.2", "0.4", "620", "900"),
    ("A서고", "A-03", "6", "1.0", "6.0", "0.8", "910", "900"),
    ("A서고", "A-04", "5", "1.0", "4.6", "0.5", "700", "900"),
    ("A서고", "A-05", "7", "0.9", "6.3", "0.3", "860", "900"),
    ("A서고", "A-06", "4", "1.0", "2.0", "0.2", "300", "900"),
    ("A서고", "A-08", "5", "1.0", "4.9", "0.4", "760", "900"),
    ("A서고", "A-03", "5", "1.0", "3.0", "0.2", "420", "900"),
    ("A서고", "A-09", "6단", "1,0", "4.8m", "0.4", "700", "900"),
    ("B서고", "B-01", "8", "1.0", "7.6", "0.2", "1100", "1200"),
    ("B서고", "B-02", "8", "1.0", "6.4", "0", "900", "1200"),
    ("B서고", "B-03", "6", "1.2", "5.8", "0.5", "980", "1200"),
    ("B서고", "B-04", "6", "1.2", "7.2", "0.9", "1250", "1200"),
    ("B서고", "B-05", "5", "1.0", "3.1", "", "500", "1000"),
    ("B서고", "B-06", "5", "1.0", "", "0.3", "560", "1000"),
    ("C서고", "C-01", "6", "1.0", "5.2", "0.7", "640", "900"),
    ("C서고", "C-02", "6", "1.0", "4.0", "0.3", "520", "900"),
    ("C서고", "C-03", "6", "1.0", "6.0", "1.2", "800", "900"),
    ("C서고", "C-04", "4", "1.0", "2.2", "0.1", "260", "900"),
    ("C 서고", "C-05", "5", "1.0", "3.8", "0.3", "480", ""),
]

CLEAN = [
    ("A서고", "A-01", "6", "1.0", "3.9", "0.20", "520", "900"),
    ("A서고", "A-02", "6", "1.0", "4.1", "0.20", "560", "900"),
    ("A서고", "A-03", "6", "1.0", "3.7", "0.15", "500", "900"),
    ("A서고", "A-04", "6", "1.0", "4.3", "0.20", "590", "900"),
    ("B서고", "B-01", "8", "1.0", "5.8", "0.25", "830", "1200"),
    ("B서고", "B-02", "8", "1.0", "6.1", "0.25", "870", "1200"),
    ("B서고", "B-03", "8", "1.0", "5.4", "0.20", "780", "1200"),
    ("B서고", "B-04", "8", "1.0", "6.3", "0.25", "900", "1200"),
]


def write_csv(path: pathlib.Path, head, rows) -> None:
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\n")
    w.writerow(head)
    for r in rows:
        w.writerow(r)
    path.write_text("\ufeff" + buf.getvalue(), encoding="utf-8")


def main() -> None:
    write_csv(DATA / "sample-busy-ko.csv", KO_HEAD, BUSY)
    en_rooms = {"A서고": "Room A", "B서고": "Room B", "C서고": "Room C", "C 서고": "RoomC"}
    def to_en(r):
        cells = list(r)
        cells[0] = en_rooms.get(cells[0], cells[0])
        cells[2] = cells[2].replace("단", "lv")
        return tuple(cells)

    write_csv(DATA / "sample-busy-en.csv", EN_HEAD, [to_en(r) for r in BUSY])
    write_csv(DATA / "sample-clean-ko.csv", KO_HEAD, CLEAN)
    write_csv(DATA / "sample-clean-en.csv", EN_HEAD, [to_en(r) for r in CLEAN])

    js = ["/*! 표본 — 모두 가상 기관(한빛기록원 성남서고)·가상 서가. 언어별 머리글만 다르다. */"]
    for name, path in [
        ("SAMPLE_BUSY_KO", "sample-busy-ko.csv"),
        ("SAMPLE_CLEAN_KO", "sample-clean-ko.csv"),
        ("SAMPLE_BUSY_EN", "sample-busy-en.csv"),
        ("SAMPLE_CLEAN_EN", "sample-clean-en.csv"),
    ]:
        text = (DATA / path).read_text(encoding="utf-8")
        js.append(f"export const {name} = {json.dumps(text, ensure_ascii=False)};")
    js.append("""
export function sample(kind, lang = 'ko') {
  const en = lang === 'en';
  if (kind === 'clean') return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;
}
""")
    (DATA / "samples.js").write_text("\n".join(js), encoding="utf-8")
    print(f"busy {len(BUSY)}서가 · clean {len(CLEAN)}서가 → data/*.csv, data/samples.js")


if __name__ == "__main__":
    main()
