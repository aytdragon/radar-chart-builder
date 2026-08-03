import json
import uuid
from pathlib import Path

import pandas as pd
import streamlit as st
from streamlit_echarts import JsCode, st_echarts
from streamlit_sortables import sort_items

TEMPLATES_PATH = Path(__file__).parent / "templates.json"

SERIES_COLORS = [
    "#2a78d6",  # blue
    "#eb6834",  # orange
    "#1baf7a",  # aqua
    "#eda100",  # yellow
    "#e87ba4",  # magenta
    "#008300",  # green
    "#4a3aa7",  # violet
    "#e34948",  # red
]

st.set_page_config(page_title="레이더 차트 빌더", layout="wide")


def new_id() -> str:
    return uuid.uuid4().hex


def default_axes():
    return [
        {"id": new_id(), "name": "공격력", "min": 0.0, "max": 100.0, "unit": ""},
        {"id": new_id(), "name": "방어력", "min": 0.0, "max": 100.0, "unit": ""},
        {"id": new_id(), "name": "속도", "min": 0.0, "max": 100.0, "unit": ""},
    ]


def load_templates() -> dict:
    if TEMPLATES_PATH.exists():
        return json.loads(TEMPLATES_PATH.read_text(encoding="utf-8"))
    return {}


def save_templates(templates: dict) -> None:
    TEMPLATES_PATH.write_text(
        json.dumps(templates, ensure_ascii=False, indent=2), encoding="utf-8"
    )


if "axes" not in st.session_state:
    st.session_state.axes = default_axes()
if "datasets" not in st.session_state:
    st.session_state.datasets = []
if "step" not in st.session_state:
    st.session_state.step = 1


def goto(step: int):
    st.session_state.step = step


def axes_valid():
    axes = st.session_state.axes
    if not axes:
        return False, "축이 하나 이상 있어야 합니다."
    for a in axes:
        if not a["name"].strip():
            return False, "모든 축에 이름을 입력해야 합니다."
        if a["min"] >= a["max"]:
            return False, f"'{a['name']}' 축의 최소값은 최대값보다 작아야 합니다."
    return True, ""


st.title("레이더 차트 빌더")
st.caption(f"STEP {st.session_state.step} / 3")

# ---------------------------------------------------------------- STEP 1
if st.session_state.step == 1:
    st.header("1단계 · 기준값 설정")

    templates = load_templates()
    with st.expander("템플릿 저장 / 불러오기"):
        col1, col2, col3 = st.columns([2, 1, 1])
        selected = col1.selectbox(
            "불러올 템플릿", options=["(선택 안 함)"] + list(templates.keys())
        )
        if col2.button("불러오기", disabled=selected == "(선택 안 함)"):
            st.session_state.axes = [
                {**item, "id": new_id()} for item in templates[selected]
            ]
            st.rerun()
        if col3.button("삭제", disabled=selected == "(선택 안 함)"):
            templates.pop(selected, None)
            save_templates(templates)
            st.rerun()

        st.divider()
        new_name = st.text_input("현재 축 설정을 템플릿으로 저장", placeholder="템플릿 이름")
        if st.button("템플릿 저장"):
            if new_name.strip():
                templates[new_name.strip()] = [
                    {
                        "name": a["name"],
                        "min": a["min"],
                        "max": a["max"],
                        "unit": a["unit"],
                    }
                    for a in st.session_state.axes
                ]
                save_templates(templates)
                st.success(f"'{new_name}' 템플릿을 저장했습니다.")
            else:
                st.warning("템플릿 이름을 입력해주세요.")

    st.subheader("축 목록")
    header = st.columns([3, 2, 2, 1.5, 1])
    header[0].caption("이름")
    header[1].caption("최소")
    header[2].caption("최대")
    header[3].caption("단위")

    for axis in st.session_state.axes:
        c1, c2, c3, c4, c5 = st.columns([3, 2, 2, 1.5, 1])
        axis["name"] = c1.text_input(
            "이름", value=axis["name"], key=f"name_{axis['id']}", label_visibility="collapsed"
        )
        axis["min"] = c2.number_input(
            "최소", value=float(axis["min"]), key=f"min_{axis['id']}", label_visibility="collapsed"
        )
        axis["max"] = c3.number_input(
            "최대", value=float(axis["max"]), key=f"max_{axis['id']}", label_visibility="collapsed"
        )
        axis["unit"] = c4.text_input(
            "단위", value=axis["unit"], key=f"unit_{axis['id']}", label_visibility="collapsed"
        )
        if c5.button("삭제", key=f"delaxis_{axis['id']}"):
            st.session_state.axes = [
                a for a in st.session_state.axes if a["id"] != axis["id"]
            ]
            st.rerun()

    if st.button("+ 축 추가"):
        st.session_state.axes.append(
            {"id": new_id(), "name": "", "min": 0.0, "max": 100.0, "unit": ""}
        )
        st.rerun()

    if len(st.session_state.axes) > 1:
        st.subheader("순서 변경 (드래그)")
        labels = [f"{a['name'] or '(이름 없음)'} · {a['id'][:6]}" for a in st.session_state.axes]
        new_order = sort_items(labels)
        if new_order != labels:
            by_label = {lbl: a for lbl, a in zip(labels, st.session_state.axes)}
            st.session_state.axes = [by_label[lbl] for lbl in new_order]
            st.rerun()

    st.divider()
    ok, msg = axes_valid()
    if not ok:
        st.error(msg)
    if st.button("다음 →", disabled=not ok, type="primary"):
        goto(2)
        st.rerun()

# ---------------------------------------------------------------- STEP 2
elif st.session_state.step == 2:
    st.header("2단계 · 데이터 입력")
    axes = st.session_state.axes

    st.subheader("데이터셋")
    c1, c2 = st.columns([4, 1])
    new_ds_name = c1.text_input(
        "데이터셋 이름",
        key="new_ds_name",
        placeholder="예: 케이스 A",
        label_visibility="collapsed",
    )
    if c2.button("+ 데이터셋 추가"):
        if new_ds_name.strip():
            st.session_state.datasets.append(
                {
                    "id": new_id(),
                    "name": new_ds_name.strip(),
                    "values": {a["id"]: a["min"] for a in axes},
                }
            )
            st.rerun()
        else:
            st.warning("데이터셋 이름을 입력해주세요.")

    if not st.session_state.datasets:
        st.info("데이터셋을 추가하면 값을 입력할 수 있습니다.")

    for ds in st.session_state.datasets:
        with st.expander(ds["name"], expanded=True):
            if st.button("데이터셋 삭제", key=f"delds_{ds['id']}"):
                st.session_state.datasets = [
                    d for d in st.session_state.datasets if d["id"] != ds["id"]
                ]
                st.rerun()
            cols = st.columns(len(axes))
            for col, axis in zip(cols, axes):
                label = f"{axis['name']} ({axis['unit']})" if axis["unit"] else axis["name"]
                current = ds["values"].get(axis["id"], axis["min"])
                clamped = min(max(float(current), float(axis["min"])), float(axis["max"]))
                ds["values"][axis["id"]] = col.number_input(
                    label,
                    min_value=float(axis["min"]),
                    max_value=float(axis["max"]),
                    value=clamped,
                    key=f"val_{ds['id']}_{axis['id']}",
                )

    st.divider()
    b1, b2 = st.columns([1, 1])
    if b1.button("← 이전"):
        goto(1)
        st.rerun()
    if b2.button("차트 보기 →", disabled=not st.session_state.datasets, type="primary"):
        goto(3)
        st.rerun()

# ---------------------------------------------------------------- STEP 3
else:
    st.header("3단계 · 차트")
    axes = st.session_state.axes
    datasets = st.session_state.datasets

    axes_meta = json.dumps(
        [
            {"name": a["name"], "min": a["min"], "max": a["max"], "unit": a["unit"]}
            for a in axes
        ],
        ensure_ascii=False,
    )
    tooltip_formatter = JsCode(
        f"""
        function (params) {{
            var axes = {axes_meta};
            var lines = [params.name || params.seriesName];
            for (var i = 0; i < axes.length; i++) {{
                var a = axes[i];
                var v = params.value[i];
                var unit = a.unit ? (' ' + a.unit) : '';
                lines.push(a.name + ': ' + v + unit + '  (범위 ' + a.min + '~' + a.max + unit + ')');
            }}
            return lines.join('<br/>');
        }}
        """
    )

    series_data = []
    for i, ds in enumerate(datasets):
        color = SERIES_COLORS[i % len(SERIES_COLORS)]
        values = [ds["values"].get(a["id"], a["min"]) for a in axes]
        series_data.append(
            {
                "value": values,
                "name": ds["name"],
                "itemStyle": {"color": color},
                "lineStyle": {"width": 2, "color": color},
                "areaStyle": {"opacity": 0.15, "color": color},
            }
        )

    option = {
        "tooltip": {"trigger": "item", "formatter": tooltip_formatter},
        "legend": {"top": "5%", "data": [ds["name"] for ds in datasets]},
        "radar": {
            "indicator": [
                {
                    "name": f"{a['name']} ({a['unit']})" if a["unit"] else a["name"],
                    "min": a["min"],
                    "max": a["max"],
                }
                for a in axes
            ],
            "splitArea": {"areaStyle": {"opacity": 1}},
        },
        "series": [
            {
                "type": "radar",
                "data": series_data,
                "label": {"show": False},
            }
        ],
    }

    st_echarts(options=option, height="600px")

    with st.expander("데이터 표"):
        table = {"축": [a["name"] for a in axes]}
        for ds in datasets:
            table[ds["name"]] = [ds["values"].get(a["id"], a["min"]) for a in axes]
        st.dataframe(pd.DataFrame(table).set_index("축"))

    st.divider()
    if st.button("← 이전"):
        goto(2)
        st.rerun()
