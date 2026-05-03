from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ParsedData(BaseModel):
    reference: str | None = None
    operation_code: str | None = None
    value_date: str | None = None
    currency: str | None = None
    amount: float | None = None
    ordering_customer: str | None = None
    beneficiary_customer: str | None = None
    remittance_information: str | None = None


class TransformRequest(BaseModel):
    swift_message: str = Field(min_length=1)


class TransformFileResponse(BaseModel):
    swift_message: str


class TransformResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int | None = None
    status: str
    confidence_score: float
    parsed_data: dict
    signals: list[str]
    xml_output: str
    processing_time_ms: int | None = None
    created_at: datetime | None = None


class HistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    confidence_score: float | None = None
    parsed_data: dict | None = None
    signals: list[str] = []
    xml_output: str | None = None
    processing_time_ms: int | None = None
    created_at: datetime | None = None