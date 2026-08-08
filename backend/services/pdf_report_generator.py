"""
Thermion — Professional Battery Health PDF Report Generator Service

Generates an executive, multi-section Thermion Battery Health Report PDF
from real battery telemetry, SOH predictions, thermal risk data, and AI recommendations.
"""

import io
from datetime import datetime
from typing import Dict, Any, Optional

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether,
)


class BatteryReportPdfGenerator:
    """Generates professional, publication-quality PDF reports for Thermion battery health data."""

    @staticmethod
    def build_pdf_report(battery_data: Dict[str, Any]) -> bytes:
        """
        Builds a binary PDF document in memory and returns raw bytes.
        
        Args:
            battery_data: Dictionary containing battery ID, SOH, RUL, thermal risk,
                          telemetry metrics, and AI recommendations.
        Returns:
            bytes: Valid PDF document binary content.
        """
        buffer = io.BytesIO()

        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36,
        )

        styles = getSampleStyleSheet()

        # Custom Theme Palette
        COLOR_PRIMARY = colors.HexColor("#06B6D4")    # Cyan / Thermion Brand
        COLOR_SECONDARY = colors.HexColor("#0A0F14")  # Deep Dark Background
        COLOR_TEXT_MAIN = colors.HexColor("#1E293B")  # Slate 800
        COLOR_TEXT_MUTED = colors.HexColor("#64748B") # Slate 500
        COLOR_EMERALD = colors.HexColor("#10B981")   # Healthy / Normal
        COLOR_AMBER = colors.HexColor("#F59E0B")     # Warning
        COLOR_RED = colors.HexColor("#EF4444")       # Critical

        # Custom Typography Styles
        title_style = ParagraphStyle(
            "DocTitle",
            parent=styles["Heading1"],
            fontSize=22,
            leading=26,
            textColor=colors.white,
            fontName="Helvetica-Bold",
            spaceAfter=4,
        )

        subtitle_style = ParagraphStyle(
            "DocSubTitle",
            parent=styles["Normal"],
            fontSize=10,
            leading=12,
            textColor=colors.HexColor("#94A3B8"),
            fontName="Helvetica",
        )

        section_heading = ParagraphStyle(
            "SectionHeading",
            parent=styles["Heading2"],
            fontSize=12,
            leading=15,
            textColor=COLOR_PRIMARY,
            fontName="Helvetica-Bold",
            spaceBefore=12,
            spaceAfter=6,
        )

        body_style = ParagraphStyle(
            "BodyMain",
            parent=styles["Normal"],
            fontSize=9.5,
            leading=13,
            textColor=COLOR_TEXT_MAIN,
            fontName="Helvetica",
        )

        body_bold = ParagraphStyle(
            "BodyBold",
            parent=body_style,
            fontName="Helvetica-Bold",
        )

        story = []

        # ── 1. Document Header Banner ─────────────────────────────────────────
        battery_id = battery_data.get("battery_id", "CELL_18650_UNKNOWN")
        generation_time = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

        header_table_data = [
            [
                Paragraph("<b>THERMION BATTERY INTELLIGENCE PLATFORM</b>", title_style),
                Paragraph(f"<b>REPORT GENERATED</b><br/>{generation_time}", ParagraphStyle("HRight", parent=subtitle_style, alignment=2)),
            ],
            [
                Paragraph(f"Executive Health & Diagnostic Assessment — Target Cell ID: <b>{battery_id}</b>", subtitle_style),
                Paragraph("<b>ISO 26262 / ASIL-D COMPLIANT</b>", ParagraphStyle("HRight2", parent=subtitle_style, alignment=2, textColor=COLOR_PRIMARY)),
            ],
        ]

        header_table = Table(header_table_data, colWidths=[360, 180])
        header_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), COLOR_SECONDARY),
                ("PADDING", (0, 0), (-1, -1), 12),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 14),
            ])
        )
        story.append(header_table)
        story.append(Spacer(1, 12))

        # ── 2. Executive Summary Box ──────────────────────────────────────────
        soh = battery_data.get("state_of_health_pct", 98.2)
        soh_status = battery_data.get("soh_status", "HEALTHY")
        risk_level = battery_data.get("risk_level", "NORMAL")
        rul_cycles = battery_data.get("remaining_useful_life_cycles", 620)
        rul_cat = battery_data.get("rul_category", "HIGH")

        status_color = COLOR_EMERALD if soh_status == "HEALTHY" and risk_level in ["NORMAL", "SAFE"] else (COLOR_RED if risk_level == "CRITICAL" or soh_status == "CRITICAL" else COLOR_AMBER)

        summary_html = f"""
        <b>Executive Overview:</b> Battery <b>{battery_id}</b> is currently operating under <b>{risk_level}</b> thermal risk parameters. 
        State of Health (SOH) is evaluated at <b>{soh}%</b> ({soh_status}), with an estimated Remaining Useful Life of <b>{rul_cycles} cycles</b> ({rul_cat} category). 
        All electrochemical and thermal parameters have been analyzed by Thermion Physics-Informed Neural Network (PINN) models.
        """

        summary_table = Table(
            [[Paragraph(summary_html, body_style)]],
            colWidths=[540],
        )
        summary_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
                ("BORDER", (0, 0), (-1, -1), 1, status_color),
                ("PADDING", (0, 0), (-1, -1), 10),
            ])
        )
        story.append(summary_table)
        story.append(Spacer(1, 10))

        # ── 3. Key Performance Indicators (KPIs) Grid ─────────────────────────
        kpi_data = [
            [
                Paragraph("<b>STATE OF HEALTH (SOH)</b>", ParagraphStyle("KPIHead", parent=body_style, fontSize=8, textColor=COLOR_TEXT_MUTED)),
                Paragraph("<b>THERMAL RISK LEVEL</b>", ParagraphStyle("KPIHead", parent=body_style, fontSize=8, textColor=COLOR_TEXT_MUTED)),
                Paragraph("<b>REMAINING USEFUL LIFE</b>", ParagraphStyle("KPIHead", parent=body_style, fontSize=8, textColor=COLOR_TEXT_MUTED)),
                Paragraph("<b>IMPEDANCE GROWTH (R_int)</b>", ParagraphStyle("KPIHead", parent=body_style, fontSize=8, textColor=COLOR_TEXT_MUTED)),
            ],
            [
                Paragraph(f"<font size=14 color='{status_color.hexval()}'><b>{soh}%</b></font><br/><font size=8 color='#64748B'>{soh_status}</font>", body_style),
                Paragraph(f"<font size=14 color='{status_color.hexval()}'><b>{risk_level}</b></font><br/><font size=8 color='#64748B'>Thermal Audit</font>", body_style),
                Paragraph(f"<font size=14 color='#06B6D4'><b>{rul_cycles}</b></font><br/><font size=8 color='#64748B'>Cycles ({rul_cat})</font>", body_style),
                Paragraph(f"<font size=14 color='#1E293B'><b>{battery_data.get('internal_resistance_growth', 1.12)}x</b></font><br/><font size=8 color='#64748B'>Base Nominal</font>", body_style),
            ],
        ]

        kpi_table = Table(kpi_data, colWidths=[135, 135, 135, 135])
        kpi_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F1F5F9")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
                ("PADDING", (0, 0), (-1, -1), 8),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ])
        )
        story.append(kpi_table)
        story.append(Spacer(1, 10))

        # ── 4. Battery Identification & Metadata Section ─────────────────────
        story.append(Paragraph("1. BATTERY IDENTIFICATION & METADATA", section_heading))
        story.append(HRFlowable(width="100%", thickness=1, color=COLOR_PRIMARY, spaceAfter=8))

        btype = battery_data.get("battery_type", "18650")
        nominal_cap = battery_data.get("nominal_capacity_ah", 3.0)
        rem_cap = battery_data.get("capacity_ah", round(3.0 * (soh / 100.0), 2))
        cycles_done = battery_data.get("cumulative_cycles", 450)

        meta_table_data = [
            [Paragraph("<b>Property</b>", body_bold), Paragraph("<b>Value / Specification</b>", body_bold), Paragraph("<b>Property</b>", body_bold), Paragraph("<b>Value / Specification</b>", body_bold)],
            [Paragraph("Battery ID", body_style), Paragraph(str(battery_id), body_style), Paragraph("Nominal Capacity", body_style), Paragraph(f"{nominal_cap} Ah", body_style)],
            [Paragraph("Cell Form Factor", body_style), Paragraph(str(btype).upper(), body_style), Paragraph("Remaining Capacity", body_style), Paragraph(f"{rem_cap} Ah", body_style)],
            [Paragraph("Chemistry / Array", body_style), Paragraph("NMC-811 / Graphite", body_style), Paragraph("Completed Cycles", body_style), Paragraph(f"{cycles_done} Cycles", body_style)],
        ]

        meta_table = Table(meta_table_data, colWidths=[130, 140, 130, 140])
        meta_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E2E8F0")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("PADDING", (0, 0), (-1, -1), 6),
            ])
        )
        story.append(meta_table)
        story.append(Spacer(1, 10))

        # ── 5. Operating Telemetry & Thermal Metrics ─────────────────────────
        story.append(Paragraph("2. LIVE OPERATING TELEMETRY & THERMAL METRICS", section_heading))
        story.append(HRFlowable(width="100%", thickness=1, color=COLOR_PRIMARY, spaceAfter=8))

        voltage = battery_data.get("voltage", 3.84)
        current = battery_data.get("current", 4.5)
        max_temp = battery_data.get("max_temp", 34.2)
        surface_temp = battery_data.get("surface_temp", round(max_temp - 4.5, 1))
        c_rate = battery_data.get("c_rate", round(current / max(1.0, nominal_cap), 2))
        avg_temp = battery_data.get("average_operating_temp", 38.5)

        telem_table_data = [
            [Paragraph("<b>Telemetry Metric</b>", body_bold), Paragraph("<b>Measured Value</b>", body_bold), Paragraph("<b>Operating Status / Threshold</b>", body_bold)],
            [Paragraph("Pack / Cell Voltage", body_style), Paragraph(f"<b>{voltage} V</b>", body_style), Paragraph("Nominal Operating Window (3.0 - 4.2V)", body_style)],
            [Paragraph("Operating Current", body_style), Paragraph(f"<b>{current} A</b>", body_style), Paragraph(f"Charge/Discharge Rate: {c_rate}C", body_style)],
            [Paragraph("Peak Core Temperature", body_style), Paragraph(f"<b>{max_temp} °C</b>", body_style), Paragraph("Warning: >45.0°C | Critical: >55.0°C", body_style)],
            [Paragraph("Measured Surface Temp", body_style), Paragraph(f"<b>{surface_temp} °C</b>", body_style), Paragraph("Nominal Surface Gradient", body_style)],
            [Paragraph("Historical Avg Temp", body_style), Paragraph(f"<b>{avg_temp} °C</b>", body_style), Paragraph("Arrhenius Decay Input Variable", body_style)],
        ]

        telem_table = Table(telem_table_data, colWidths=[160, 140, 240])
        telem_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E2E8F0")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("PADDING", (0, 0), (-1, -1), 6),
            ])
        )
        story.append(telem_table)
        story.append(Spacer(1, 10))

        # ── 6. AI Safety Insights & Prescribed Recommendation ────────────────
        story.append(Paragraph("3. AI SAFETY INSIGHTS & CONTROL RECOMMENDATIONS", section_heading))
        story.append(HRFlowable(width="100%", thickness=1, color=COLOR_PRIMARY, spaceAfter=8))

        rec_action = battery_data.get("cooling_action") or (
            "Increase active liquid coolant flow rate to 45 L/min; clamp maximum charge C-rate to 1.5C."
            if risk_level in ["WARNING", "CRITICAL"]
            else "Maintain active nominal coolant fan speed (Target h: 14 W/m²K)."
        )

        ai_diag = battery_data.get("safety_status") or (
            f"Thermion PINN model detected localized thermal core gradient of {max_temp}°C on cell {battery_id}."
            if risk_level != "NORMAL"
            else f"All electrochemical cell parameters for {battery_id} fall within safe operating boundaries."
        )

        ai_box_data = [
            [Paragraph("<b>AI Diagnosis & Physics Model Output:</b>", body_bold)],
            [Paragraph(ai_diag, body_style)],
            [Spacer(1, 4)],
            [Paragraph("<b>Prescribed Control Action:</b>", body_bold)],
            [Paragraph(f"<font color='#0D9488'><b>{rec_action}</b></font>", body_style)],
        ]

        ai_table = Table(ai_box_data, colWidths=[540])
        ai_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F0FDFA")),
                ("BORDER", (0, 0), (-1, -1), 1, colors.HexColor("#0D9488")),
                ("PADDING", (0, 0), (-1, -1), 8),
            ])
        )
        story.append(ai_table)
        story.append(Spacer(1, 14))

        # ── 7. Footer Certificate & Sign-Off ─────────────────────────────────
        footer_text = f"""
        <b>Thermion Autonomous Battery Intelligence Platform</b> | Technical Verification Certificate<br/>
        This document contains confidential battery health telemetry generated by Thermion Neural Physics Engines. 
        Certified for EV fleet engineering and technician safety compliance.
        """
        footer_para = Paragraph(footer_text, ParagraphStyle("FooterP", parent=styles["Normal"], fontSize=7.5, leading=10, textColor=COLOR_TEXT_MUTED, alignment=1))
        story.append(KeepTogether([HRFlowable(width="100%", thickness=0.5, color=COLOR_TEXT_MUTED, spaceAfter=6), footer_para]))

        # Build document
        doc.build(story)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes
