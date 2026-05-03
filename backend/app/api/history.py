from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models.transformation import Transformation
from app.models.user import User
from app.schemas.transformation import HistoryResponse


router = APIRouter(
	prefix="/history",
	tags=["History"]
)


@router.get("/", response_model=list[HistoryResponse])
def list_history(
	skip: int = Query(0, ge=0),
	limit: int = Query(20, ge=1, le=100),
	db: Session = Depends(get_db),
	current_user: User = Depends(get_current_user),
):
	records = (
		db.query(Transformation)
		.filter(Transformation.user_id == current_user.id)
		.order_by(Transformation.created_at.desc())
		.offset(skip)
		.limit(limit)
		.all()
	)

	return [
		{
			"id": record.id,
			"status": record.status,
			"confidence_score": record.confidence_score,
			"parsed_data": _safe_json_load(record.parsed_data_json),
			"signals": _safe_json_load(record.signals_json) or [],
			"xml_output": record.output_xml,
			"processing_time_ms": record.processing_time_ms,
			"created_at": record.created_at,
		}
		for record in records
	]


@router.get("/{transformation_id}", response_model=HistoryResponse)
def get_history_item(
	transformation_id: int,
	db: Session = Depends(get_db),
	current_user: User = Depends(get_current_user),
):
	record = (
		db.query(Transformation)
		.filter(Transformation.id == transformation_id, Transformation.user_id == current_user.id)
		.first()
	)
	if record is None:
		raise HTTPException(status_code=404, detail="Transformation not found")

	return {
		"id": record.id,
		"status": record.status,
		"confidence_score": record.confidence_score,
		"parsed_data": _safe_json_load(record.parsed_data_json),
		"signals": _safe_json_load(record.signals_json) or [],
		"xml_output": record.output_xml,
		"processing_time_ms": record.processing_time_ms,
		"created_at": record.created_at,
	}


def _safe_json_load(raw_value: str | None):
	if not raw_value:
		return None

	import json

	try:
		return json.loads(raw_value)
	except json.JSONDecodeError:
		return None
