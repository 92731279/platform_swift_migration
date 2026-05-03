from __future__ import annotations

import json
import re
from typing import Any

from app.services.export_xml import build_iso20022_xml


FIELD_PATTERN = re.compile(r"(?m)^:(\d{2}[A-Z]?):(.*?)(?=^:\d{2}[A-Z]?:|\Z)", re.S)


def _normalize_message(swift_message: str) -> str:
    return "\n".join(line.strip() for line in swift_message.strip().splitlines() if line.strip())


def _parse_mt103(swift_message: str) -> tuple[dict[str, Any], list[str], str, float]:
    normalized_message = _normalize_message(swift_message)
    if not normalized_message:
        return {}, ["empty_message"], "reject", 0.0

    fields = {match.group(1): match.group(2).strip() for match in FIELD_PATTERN.finditer(normalized_message)}
    signals: list[str] = []

    required_fields = ["20", "32A", "50K", "59"]
    missing_fields = [field for field in required_fields if field not in fields]
    if missing_fields:
        signals.append(f"missing_fields:{','.join(missing_fields)}")

    reference = fields.get("20")
    operation_code = fields.get("23B")
    value_date = currency = amount = None

    if "32A" in fields and len(fields["32A"]) >= 10:
        value_date = fields["32A"][0:6]
        currency = fields["32A"][6:9]
        amount_raw = fields["32A"][9:].replace(",", ".").replace(" ", "")
        try:
            amount = float(amount_raw)
        except ValueError:
            signals.append("invalid_amount")

    parsed_data = {
        "reference": reference,
        "operation_code": operation_code,
        "value_date": value_date,
        "currency": currency,
        "amount": amount,
        "ordering_customer": fields.get("50K"),
        "beneficiary_customer": fields.get("59"),
        "remittance_information": fields.get("70"),
    }

    populated_fields = sum(1 for value in parsed_data.values() if value not in (None, ""))
    confidence = round(populated_fields / max(len(parsed_data), 1), 2)

    if not missing_fields:
        status = "success"
    elif populated_fields >= 3:
        status = "fallback"
    else:
        status = "reject"

    if status == "success":
        signals.append("parsed_nominal_path")
    elif status == "fallback":
        signals.append("parsed_with_fallback")
    else:
        signals.append("parse_rejected")

    return parsed_data, signals, status, confidence


def run_hybrid_engine(swift_message: str) -> dict[str, Any]:
    parsed_data, signals, status, confidence = _parse_mt103(swift_message)

    if status == "reject":
        xml_output = ""
    else:
        xml_output = build_iso20022_xml(parsed_data)

    return {
        "status": status,
        "confidence_score": confidence,
        "parsed_data": parsed_data,
        "signals": signals,
        "xml_output": xml_output,
    }


def serialize_payload(payload: dict[str, Any]) -> str:
    return json.dumps(payload, ensure_ascii=False)