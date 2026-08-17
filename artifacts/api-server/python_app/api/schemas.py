from datetime import date, datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class HealthStatus(BaseModel):
    status: Literal["ok"]


class ReadyStatus(BaseModel):
    status: Literal["ready"]
    database: Literal["ok"]


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    auth_subject: str
    email: str
    display_name: str
    role: Literal["admin", "employee"]
    is_active: bool


CustomerStatus = Literal["active", "inactive"]


class CustomerCreate(BaseModel):
    legal_name: str = Field(min_length=1, max_length=255)
    trade_name: str | None = Field(default=None, max_length=255)
    tax_id: str | None = Field(default=None, max_length=32)
    email: str | None = Field(default=None, max_length=320)
    phone: str | None = Field(default=None, max_length=64)
    relationship_started_on: date | None = None
    commercial_notes: str | None = Field(default=None, max_length=5000)

    @field_validator(
        "legal_name",
        "trade_name",
        "tax_id",
        "email",
        "phone",
        "commercial_notes",
        mode="before",
    )
    @classmethod
    def strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            return stripped or None
        return value

    @field_validator("legal_name")
    @classmethod
    def require_legal_name(cls, value: str) -> str:
        if not value:
            raise ValueError("legal_name must not be blank")
        return value


class CustomerUpdate(BaseModel):
    legal_name: str | None = Field(default=None, min_length=1, max_length=255)
    trade_name: str | None = Field(default=None, max_length=255)
    tax_id: str | None = Field(default=None, max_length=32)
    email: str | None = Field(default=None, max_length=320)
    phone: str | None = Field(default=None, max_length=64)
    relationship_started_on: date | None = None
    status: CustomerStatus | None = None
    commercial_notes: str | None = Field(default=None, max_length=5000)

    @field_validator(
        "legal_name",
        "trade_name",
        "tax_id",
        "email",
        "phone",
        "commercial_notes",
        mode="before",
    )
    @classmethod
    def strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            return stripped or None
        return value

    @field_validator("legal_name")
    @classmethod
    def require_legal_name(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("legal_name cannot be cleared")
        return value


class CustomerMetrics(BaseModel):
    project_count: int
    quote_count: int
    accepted_quote_count: int
    quoted_total: Decimal
    finalized_total: Decimal
    last_quote_at: datetime | None


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    legal_name: str
    trade_name: str | None
    tax_id: str | None
    email: str | None
    phone: str | None
    relationship_started_on: date | None
    status: CustomerStatus
    commercial_notes: str | None
    created_at: datetime
    updated_at: datetime
    metrics: CustomerMetrics


class CustomerListResponse(BaseModel):
    items: list[CustomerResponse]
    total: int
    limit: int
    offset: int


class ProductCreate(BaseModel):
    sku: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=5000)
    default_material: str | None = Field(default=None, max_length=120)
    default_thickness_mm: Decimal | None = Field(default=None, ge=0)
    default_finish: str | None = Field(default=None, max_length=120)
    default_complexity: str | None = Field(default=None, max_length=120)
    default_unit_cost: Decimal | None = Field(default=None, ge=0)
    is_active: bool = True

    @field_validator(
        "sku",
        "name",
        "description",
        "default_material",
        "default_finish",
        "default_complexity",
        mode="before",
    )
    @classmethod
    def strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            return stripped or None
        return value

    @field_validator("sku", "name")
    @classmethod
    def require_product_text(cls, value: str) -> str:
        if not value:
            raise ValueError("product text must not be blank")
        return value


class ProductUpdate(BaseModel):
    sku: str | None = Field(default=None, max_length=100)
    name: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=5000)
    default_material: str | None = Field(default=None, max_length=120)
    default_thickness_mm: Decimal | None = Field(default=None, ge=0)
    default_finish: str | None = Field(default=None, max_length=120)
    default_complexity: str | None = Field(default=None, max_length=120)
    default_unit_cost: Decimal | None = Field(default=None, ge=0)
    is_active: bool | None = None

    @field_validator(
        "sku",
        "name",
        "description",
        "default_material",
        "default_finish",
        "default_complexity",
        mode="before",
    )
    @classmethod
    def strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            return stripped or None
        return value

    @field_validator("sku", "name")
    @classmethod
    def require_product_text(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("sku and name cannot be cleared")
        if not value:
            raise ValueError("product text must not be blank")
        return value

    @field_validator("is_active")
    @classmethod
    def require_product_status(cls, value: bool | None) -> bool:
        if value is None:
            raise ValueError("is_active cannot be null")
        return value


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    sku: str
    name: str
    description: str | None
    default_material: str | None
    default_thickness_mm: Decimal | None
    default_finish: str | None
    default_complexity: str | None
    default_unit_cost: Decimal | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductResponse]
    total: int
    limit: int
    offset: int


UrgencyLevel = Literal["low", "normal", "high", "urgent"]


class ProjectCreate(BaseModel):
    customer_id: UUID
    name: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=5000)
    requested_delivery_on: date | None = None
    urgency: UrgencyLevel = "normal"
    delivery_address: str | None = Field(default=None, max_length=2000)

    @field_validator("name", "description", "delivery_address", mode="before")
    @classmethod
    def strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            return stripped or None
        return value

    @field_validator("name")
    @classmethod
    def require_project_name(cls, value: str) -> str:
        if not value:
            raise ValueError("project name must not be blank")
        return value


class ProjectUpdate(BaseModel):
    customer_id: UUID | None = None
    name: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=5000)
    requested_delivery_on: date | None = None
    urgency: UrgencyLevel | None = None
    delivery_address: str | None = Field(default=None, max_length=2000)

    @field_validator("name", "description", "delivery_address", mode="before")
    @classmethod
    def strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            return stripped or None
        return value

    @field_validator("name")
    @classmethod
    def require_project_name(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("project name cannot be cleared")
        if not value:
            raise ValueError("project name must not be blank")
        return value

    @field_validator("customer_id")
    @classmethod
    def require_customer_id(cls, value: UUID | None) -> UUID:
        if value is None:
            raise ValueError("customer_id cannot be null")
        return value


class CustomerReference(BaseModel):
    id: UUID
    legal_name: str
    trade_name: str | None


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    customer_id: UUID
    name: str
    description: str | None
    requested_delivery_on: date | None
    urgency: UrgencyLevel
    delivery_address: str | None
    created_at: datetime
    updated_at: datetime
    customer: CustomerReference


class ProjectListResponse(BaseModel):
    items: list[ProjectResponse]
    total: int
    limit: int
    offset: int