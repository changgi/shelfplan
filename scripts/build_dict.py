#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Shelfplan 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Shelfplan — Will the shelves hold?",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Will the shelves hold?",
        "og:description": "Paste a stack list and Shelfplan judges eight signals — headroom, time to full, balance, load, numbering, values, growth basis, room to move — and names the room that fills first. The list never leaves the browser.",
        "twitter:title": "Shelfplan — Will the shelves hold?",
        "twitter:description": "Which stack fills first, and where the records can move. In the browser only.",
        "description": "Paste a stack list (levels, shelf length, use, annual growth, load) and Shelfplan judges eight signals and calculates which room fills first within five years. The list never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Shelfplan 홈": "Shelfplan home",
    "서가 수용 판정": "Shelf capacity verdict",
    "주요 섹션": "Main sections",
    "서가": "Stacks",
    "판정": "Verdict",
    "단면도": "Section",
    "포화": "Horizon",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "서가 목록 넣기로 바로 가기": "Skip to the stack list input",
    # ── 히어로 ──────────────────────────────────────────────────
    "서가가": "Will the shelves",
    "버티는가": "hold?",
    "서가가 버티는가": "Will the shelves<br>hold?",
    "서가 목록을 그대로 넣으면 서가마다 여덟 신호 — 여유율, 포화 시점, 서고 안 적재 균형, 하중, 번호와 위치, 값 품질, 성장 근거, 재배치 여지 — 를 견주어 어느 서가가 먼저 차는지, 어디로 옮길 수 있는지 가려냅니다. 5년 뒤 포화 연도를 계산하고, 목록은 저장되지도 전송되지도 않습니다.":
        "Paste the stack list as it is and Shelfplan weighs every stack against eight signals — headroom, time to full, balance within the room, load, numbering and place, value quality, the basis of growth, and room to move — then names which stack fills first and where its records can go. It calculates the year a room fills within five years, and the list is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 목록 넣기": "Try my own list",
    "판정 규칙": "Verdict rules",
    "판정 신호": "signals",
    "년 예측": "year horizon",
    "점 만점": "points",
    "전송": "sent",
    # ── 표본 카드 ────────────────────────────────────────────────
    "표본 서가 판정 요약": "Sample stack verdict summary",
    "표본 · 한빛기록원 성남서고 2026": "Sample · Hanbit Archives, Seongnam store, 2026",
    "20서가 · 서고 3": "20 stacks · 3 rooms",
    "꽉 찬 서가 4": "4 stacks full",
    "여유율": "Headroom",
    "포화 시점": "Time to full",
    "적재 균형": "Balance",
    "하중": "Load",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "사용률": "Rate",
    "여유": "Free",
    "용량": "Capacity",
    "사용": "Used",
    # ── 01 입력 ─────────────────────────────────────────────────
    "01 — 서가": "01 — Stacks",
    "서가 목록을 그대로 넣으세요": "Paste the stack list as it is",
    "한 행이 서가 하나입니다. 단수 × 선반 길이가 용량이고, 사용과 연간 증가로 여유와 포화 연도를 셉니다. 머리글 이름으로 열을 찾으므로 순서는 상관없습니다. 목록은 저장되지도 전송되지도 않습니다.":
        "One row is one stack. Levels times shelf length is the capacity, and use and annual growth give the free space and the year it fills. Columns are found by header name, so the order does not matter. The list is neither stored nor sent.",
    "서가 목록": "Stack list",
    "목록 파일 고르기": "Choose a list file",
    "표본 — 꽉 차 가는 서고": "Sample — a store filling up",
    "표본 — 여유 있는 서고": "Sample — a store with room",
    "판정하기": "Judge",
    "비우기": "Clear",
    "예측 기간": "Horizon",
    "3년": "3 years",
    "5년": "5 years",
    "8년": "8 years",
    "10년": "10 years",
    "기준 연도": "Base year",
    "여유 기준": "Tight limit",
    "85% 넘으면 빠듯": "Tight above 85%",
    "80% 넘으면 빠듯": "Tight above 80%",
    "90% 넘으면 빠듯": "Tight above 90%",
    "머리글": "Header",
    "서고, 서가, 단수, 선반길이(m), 사용(m), 연간증가(m), 적재중량(kg), 적재한도(kg)":
        "Room, Stack, Levels, Shelf length (m), Used (m), Annual growth (m), Load (kg), Load limit (kg)",
    "— 용량은 단수 × 선반길이입니다. 연간증가가 없으면 포화 시점을 계산하지 못하고, 그 사실과 함께 성장 근거 신호에서 감점합니다.":
        "— Capacity is levels times shelf length. Without annual growth the time to full cannot be counted, and the growth signal says so and loses points.",
    # ── 02 판정 ─────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "어느 서가부터 손댈까": "Which stack to work on first",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 목록만으로는 알 수 없는 것(선반 위 기록물의 실제 무게 배분, 서고 바닥 하중 한도, 서가 자체의 노후)을 늘 함께 적습니다.":
        "The score is the sum of eight signals. Apart from the score, the tool always states what this list cannot tell: how weight is spread on a shelf, the floor loading of the room, and the age of the shelving itself.",
    "수용 정합 점수": "Capacity fit score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 단면도 ───────────────────────────────────────────────
    "03 — 단면도": "03 — Section",
    "서고마다 어디까지 찼나": "How far each room has filled",
    "막대 하나가 서가 하나이고, 옅은 선은 용량, 붉은 구간은 85%를 넘은 부분입니다. 100%를 넘은 서가는 막대가 끝까지 차고 숫자가 100을 넘습니다. 서고를 골라 볼 수 있습니다.":
        "One bar is one stack; the thin line is capacity, and the hatched part is what passes 85%. A stack over 100% fills the bar and its number goes past 100. You can narrow the view to one room.",
    "서가 사용률": "Stack use",
    "전체 서고": "All rooms",
    "서고 필터": "Room filter",
    "주의 80%": "Watch 80%",
    "빠듯 85%": "Tight 85%",
    "초과 100%": "Over 100%",
    "서고": "Room",
    "단수": "Levels",
    "연간증가": "Growth",
    "포화까지": "To full",
    "적재율": "Load rate",
    "상태": "Status",
    # ── 04 포화 ─────────────────────────────────────────────────
    "04 — 포화": "04 — Horizon",
    "몇 년 뒤 차는가, 어디로 옮길 수 있나": "Which year it fills, and where it can move",
    "서고마다 지금 사용에서 연간 증가를 더해 그린 선과 용량입니다. 선이 위의 용량선을 넘는 해가 포화 연도이고, 아래 표는 꽉 찬 서가의 초과분을 같은 서고의 빈 서가가 받을 수 있는지 계산합니다.":
        "For each room the line adds annual growth to today's use, against the capacity line. The year the line passes capacity is the year it fills, and the table below tests whether a free stack in the same room can take the overflow.",
    "서고별 사용과 용량": "Use and capacity by room",
    "배치 제안": "Placement proposal",
    "옮기는 서가": "Stack to relieve",
    "필요한 공간": "Space needed",
    "받을 서가": "Receiving stack",
    "받을 여유": "Free there",
    # ── 05 할 일 ────────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "이번 분기에 할 세 가지": "Three things to do this quarter",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 목록을 다시 넣어 포화 연도가 어떻게 움직이는지 남기세요.":
        "Start with the signal that lost the most points. After fixing, put the same list back in and record how the year it fills moved.",
    "확인 목록": "Check list",
    # ── 06 보고서 ───────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "A number with its conditions",
    "문장마다 그 숫자가 나온 조건(서가 수·예측 기간·기준 연도·여유 기준·규칙 버전)을 함께 적습니다. 이 보고서는 기록물의 내용을 판정하지 않고, 서가에서 확인할 자리만 남깁니다.":
        "Every sentence carries the conditions it came from — stack count, horizon, base year, tight limit and rule version. This report does not judge the content of the records; it leaves the places to check in the stacks.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ─────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "공간과 무게를 가른다": "Space and weight, apart",
    "용량은 단수 × 선반 길이(선형 미터)이고, 사용률은 그 용량에 대한 지금 사용입니다. 적재 중량은 서가 전체 무게로 한도와 견줍니다. 선반 위 무게 배분, 서고 바닥의 하중 한도, 서가 자체의 노후는 이 도구가 보지 못하며 그 사실을 보고서에 적습니다.":
        "Capacity is levels times shelf length in linear metres, and the rate is the use against that capacity. Load compares the whole stack's weight with its limit. How weight is spread on a shelf, the floor loading of the room and the age of the shelving are not seen here, and the report says so.",
    "기준값은 이 도구의 것": "These limits are the tool's own",
    "빠듯 85%, 초과 100%, 적재 하중 85%, 서고 안 사용률 흩어짐 0.12, 서가 번호 건너뜀, 선반 1단 0.5~1.5m는 법령이 아니라 이 도구가 정한 실무 기준입니다. 여유 기준은 화면에서 바꿀 수 있지만 85%가 기본입니다.":
        "Tight at 85%, over at 100%, load at 85%, a spread of 0.12 in stack rates within a room, a skipped stack number, and a shelf of 0.5–1.5 m are working rules of this tool, not statute. The tight limit can be changed on the page; 85% is the default.",
    "목록은 남지 않는다": "The list does not stay",
    "붙여넣은 목록은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 서가입니다.":
        "A pasted list is read inside the browser only, and nothing is stored when the verdict is done. The report and CSV are made only when the visitor saves them. Every sample is a fictional stack of a fictional institution.",
    "연간 증가가 없거나 0이면 포화 시점을 계산하지 못하고, 그 사실을 보고서에 적습니다. 포화 연도는 지금의 증가율이 그대로 이어진다고 가정한 값이며, 이관·폐기로 공간이 비면 달라집니다. 서고 사이 이동은 같은 서고 안에서만 계산합니다.":
        "Without annual growth, or with growth at zero, the time to full cannot be counted, and the report says so. The year it fills assumes today's growth continues, and changes when transfer or destruction frees space. Moves are calculated within one room only.",
    # ── 바닥글 ──────────────────────────────────────────────────
    "서가 목록에서 여유율·포화 시점·적재 균형·하중을 여덟 신호로 판정하고 5년 뒤 포화 서고와 배치 제안을 만드는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.":
        "A static page that judges headroom, time to full, balance and load from a stack list, and draws the room that fills within five years with a placement proposal. It neither stores nor sends the list.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "바닥글 링크": "Footer links",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)":
        "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 서가를 셉니다. JavaScript를 켜 주세요.":
        "This tool counts the stacks in your browser. Please turn on JavaScript.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(DICT)} keys → {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
