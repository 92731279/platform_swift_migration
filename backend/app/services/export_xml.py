from __future__ import annotations

from xml.etree import ElementTree as ET


def build_iso20022_xml(parsed_data: dict) -> str:
	root = ET.Element("Document")
	fi_to_fi = ET.SubElement(root, "FIToFICstmrCdtTrf")
	grp_hdr = ET.SubElement(fi_to_fi, "GrpHdr")
	tx_inf = ET.SubElement(fi_to_fi, "CdtTrfTxInf")

	if parsed_data.get("reference"):
		ET.SubElement(grp_hdr, "MsgId").text = str(parsed_data["reference"])

	if parsed_data.get("amount") is not None:
		amt = ET.SubElement(tx_inf, "IntrBkSttlmAmt")
		amt.set("Ccy", str(parsed_data.get("currency") or "EUR"))
		amt.text = f'{float(parsed_data["amount"]):.2f}'

	debtor = ET.SubElement(tx_inf, "Dbtr")
	debtor.text = parsed_data.get("ordering_customer") or ""

	creditor = ET.SubElement(tx_inf, "Cdtr")
	creditor.text = parsed_data.get("beneficiary_customer") or ""

	remittance = parsed_data.get("remittance_information")
	if remittance:
		rmt = ET.SubElement(tx_inf, "RmtInf")
		ET.SubElement(rmt, "Ustrd").text = remittance

	return ET.tostring(root, encoding="unicode")
