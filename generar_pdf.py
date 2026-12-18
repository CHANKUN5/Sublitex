"""Genera el cuadernillo de estudio desde preguntas.json.

Uso: python generar_pdf.py
Requiere reportlab (pip install reportlab).
"""

from __future__ import annotations

import html
import json
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "preguntas.json"
OUTPUT = ROOT / "SOFI_Preguntas_para_memorizar.pdf"
INK = colors.HexColor("#332822")
MUTED = colors.HexColor("#76675D")
ACCENT = colors.HexColor("#A65A39")
RULE = colors.HexColor("#E5D9CD")
ANSWER_BG = colors.HexColor("#FAF5EF")


def register_fonts() -> tuple[str, str]:
    regular = Path("C:/Windows/Fonts/arial.ttf")
    bold = Path("C:/Windows/Fonts/arialbd.ttf")
    if regular.exists() and bold.exists():
        pdfmetrics.registerFont(TTFont("SofiArial", str(regular)))
        pdfmetrics.registerFont(TTFont("SofiArialBold", str(bold)))
        return "SofiArial", "SofiArialBold"
    return "Helvetica", "Helvetica-Bold"


def draw_page(canvas, document) -> None:
    width, height = A4
    canvas.saveState()
    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.7)
    canvas.line(43, height - 40, width - 43, height - 40)
    canvas.setFillColor(ACCENT)
    canvas.setFont(document.body_font_bold, 9)
    canvas.drawString(43, height - 32, "SUBLITEX  /  SOFI")
    canvas.setFillColor(MUTED)
    canvas.setFont(document.body_font, 8.5)
    canvas.drawString(43, 27, "Preguntas para la sustentación")
    canvas.drawRightString(width - 43, 27, f"Página {document.page}")
    canvas.restoreState()


def make_pdf() -> None:
    questions = json.loads(SOURCE.read_text(encoding="utf-8"))
    if not isinstance(questions, list) or not questions:
        raise ValueError("preguntas.json debe contener una lista de preguntas")
    ids = [str(item["id"]) for item in questions]
    expected = [str(index) for index in range(1, len(questions) + 1)]
    if ids != expected:
        raise ValueError("Las preguntas deben estar numeradas consecutivamente")

    normal, bold = register_fonts()
    document = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        leftMargin=43,
        rightMargin=43,
        topMargin=57,
        bottomMargin=46,
        title="SOFI | Preguntas para memorizar",
        author="Sublitex",
    )
    document.body_font = normal
    document.body_font_bold = bold

    title_style = ParagraphStyle(
        "title",
        fontName=bold,
        fontSize=20,
        leading=25,
        textColor=INK,
        spaceAfter=8,
    )
    intro_style = ParagraphStyle(
        "intro",
        fontName=normal,
        fontSize=10,
        leading=14,
        textColor=MUTED,
        spaceAfter=18,
    )
    category_style = ParagraphStyle(
        "category",
        fontName=bold,
        fontSize=8.2,
        leading=11,
        textColor=ACCENT,
        spaceAfter=5,
    )
    question_style = ParagraphStyle(
        "question",
        fontName=bold,
        fontSize=11.2,
        leading=15,
        textColor=INK,
        spaceAfter=8,
    )
    answer_style = ParagraphStyle(
        "answer",
        fontName=normal,
        fontSize=9.7,
        leading=14.4,
        textColor=INK,
        alignment=TA_LEFT,
    )

    story = [
        Paragraph("Preguntas para la sustentación", title_style),
        Paragraph(
            f"SOFI · {len(questions)} preguntas y respuestas para practicar en voz alta.",
            intro_style,
        ),
        HRFlowable(width="100%", thickness=1, color=RULE, spaceAfter=16),
    ]
    card_width = A4[0] - document.leftMargin - document.rightMargin

    for item in questions:
        number = html.escape(str(item["id"]))
        category = html.escape(str(item["categoria"]).upper())
        question = html.escape(str(item["pregunta"]))
        answer = html.escape(str(item["respuesta"]))
        answer_box = Table(
            [[Paragraph(answer, answer_style)]],
            colWidths=[card_width],
            hAlign="LEFT",
        )
        answer_box.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), ANSWER_BG),
                    ("BOX", (0, 0), (-1, -1), 0.5, RULE),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 9),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
                ]
            )
        )
        story.append(
            KeepTogether(
                [
                    Paragraph(category, category_style),
                    Paragraph(f"{number}. {question}", question_style),
                    answer_box,
                    Spacer(1, 16),
                ]
            )
        )

    document.build(story, onFirstPage=draw_page, onLaterPages=draw_page)
    print(f"Creado: {OUTPUT} ({len(questions)} preguntas)")


if __name__ == "__main__":
    make_pdf()
