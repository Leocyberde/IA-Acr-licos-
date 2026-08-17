from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status

from ..core.auth import current_user, require_role
from ..core.database import check_connection
from ..services.customers import (
    CustomerConflictError,
    CustomerNotFoundError,
    create_customer,
    get_customer,
    list_customers,
    update_customer,
)
from ..services.products import (
    ProductConflictError,
    ProductNotFoundError,
    create_product,
    get_product,
    list_products,
    update_product,
)
from ..services.projects import (
    ProjectCustomerError,
    ProjectNotFoundError,
    create_project,
    get_project,
    list_projects,
    update_project,
)
from .schemas import (
    CustomerCreate,
    CustomerListResponse,
    CustomerResponse,
    CustomerUpdate,
    HealthStatus,
    ProductCreate,
    ProductListResponse,
    ProductResponse,
    ProductUpdate,
    ProjectCreate,
    ProjectListResponse,
    ProjectResponse,
    ProjectUpdate,
    ReadyStatus,
    UserResponse,
)

router = APIRouter()


@router.get("/healthz", response_model=HealthStatus, tags=["health"])
def health_check() -> HealthStatus:
    return HealthStatus(status="ok")


@router.get("/readyz", response_model=ReadyStatus, tags=["health"])
def readiness_check() -> ReadyStatus:
    try:
        check_connection()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is unavailable",
        ) from None
    return ReadyStatus(status="ready", database="ok")


@router.get(
    "/me",
    response_model=UserResponse,
    tags=["auth"],
    dependencies=[Depends(current_user)],
)
async def get_current_user(
    user: Annotated[dict, Depends(current_user)],
) -> UserResponse:
    return UserResponse.model_validate(user)


@router.get(
    "/admin/ping",
    response_model=UserResponse,
    tags=["auth"],
)
async def admin_ping(
    user: Annotated[dict, Depends(require_role("admin"))],
) -> UserResponse:
    return UserResponse.model_validate(user)


@router.get(
    "/customers",
    response_model=CustomerListResponse,
    tags=["customers"],
)
async def get_customers(
    _: Annotated[dict, Depends(current_user)],
    search: str | None = Query(default=None, min_length=1, max_length=120),
    customer_status: str | None = Query(
        default=None,
        alias="status",
        pattern="^(active|inactive)$",
    ),
    limit: int = Query(default=25, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> CustomerListResponse:
    items, total = list_customers(
        search=search,
        status=customer_status,
        limit=limit,
        offset=offset,
    )
    return CustomerListResponse(
        items=[CustomerResponse.model_validate(item) for item in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post(
    "/customers",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["customers"],
)
async def post_customer(
    payload: CustomerCreate,
    user: Annotated[dict, Depends(current_user)],
) -> CustomerResponse:
    values = payload.model_dump(exclude_none=True)
    try:
        customer = create_customer(
            actor_user_id=user["id"],
            values=values,
        )
    except CustomerConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    return CustomerResponse.model_validate(customer)


@router.get(
    "/customers/{customer_id}",
    response_model=CustomerResponse,
    tags=["customers"],
)
async def get_customer_by_id(
    customer_id: UUID,
    _: Annotated[dict, Depends(current_user)],
) -> CustomerResponse:
    try:
        customer = get_customer(customer_id)
    except CustomerNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        ) from None
    return CustomerResponse.model_validate(customer)


@router.patch(
    "/customers/{customer_id}",
    response_model=CustomerResponse,
    tags=["customers"],
)
async def patch_customer(
    customer_id: UUID,
    payload: CustomerUpdate,
    user: Annotated[dict, Depends(current_user)],
) -> CustomerResponse:
    values = payload.model_dump(exclude_unset=True)
    try:
        customer = update_customer(
            actor_user_id=user["id"],
            customer_id=customer_id,
            values=values,
        )
    except CustomerNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        ) from None
    except CustomerConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    return CustomerResponse.model_validate(customer)


@router.post(
    "/customers/{customer_id}/deactivate",
    response_model=CustomerResponse,
    tags=["customers"],
)
async def deactivate_customer(
    customer_id: UUID,
    user: Annotated[dict, Depends(current_user)],
) -> CustomerResponse:
    try:
        customer = update_customer(
            actor_user_id=user["id"],
            customer_id=customer_id,
            values={"status": "inactive"},
        )
    except CustomerNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        ) from None
    return CustomerResponse.model_validate(customer)


@router.get(
    "/products",
    response_model=ProductListResponse,
    tags=["products"],
)
async def get_products(
    _: Annotated[dict, Depends(current_user)],
    search: str | None = Query(default=None, min_length=1, max_length=120),
    is_active: bool | None = Query(default=True, alias="active"),
    limit: int = Query(default=25, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> ProductListResponse:
    items, total = list_products(
        search=search,
        is_active=is_active,
        limit=limit,
        offset=offset,
    )
    return ProductListResponse(
        items=[ProductResponse.model_validate(item) for item in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post(
    "/products",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["products"],
)
async def post_product(
    payload: ProductCreate,
    user: Annotated[dict, Depends(current_user)],
) -> ProductResponse:
    try:
        product = create_product(
            actor_user_id=user["id"],
            values=payload.model_dump(exclude_none=True),
        )
    except ProductConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    return ProductResponse.model_validate(product)


@router.get(
    "/products/{product_id}",
    response_model=ProductResponse,
    tags=["products"],
)
async def get_product_by_id(
    product_id: UUID,
    _: Annotated[dict, Depends(current_user)],
) -> ProductResponse:
    try:
        product = get_product(product_id)
    except ProductNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        ) from None
    return ProductResponse.model_validate(product)


@router.patch(
    "/products/{product_id}",
    response_model=ProductResponse,
    tags=["products"],
)
async def patch_product(
    product_id: UUID,
    payload: ProductUpdate,
    user: Annotated[dict, Depends(current_user)],
) -> ProductResponse:
    try:
        product = update_product(
            actor_user_id=user["id"],
            product_id=product_id,
            values=payload.model_dump(exclude_unset=True),
        )
    except ProductNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        ) from None
    except ProductConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    return ProductResponse.model_validate(product)


@router.post(
    "/products/{product_id}/deactivate",
    response_model=ProductResponse,
    tags=["products"],
)
async def deactivate_product(
    product_id: UUID,
    user: Annotated[dict, Depends(current_user)],
) -> ProductResponse:
    try:
        product = update_product(
            actor_user_id=user["id"],
            product_id=product_id,
            values={"is_active": False},
        )
    except ProductNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        ) from None
    return ProductResponse.model_validate(product)


@router.get(
    "/projects",
    response_model=ProjectListResponse,
    tags=["projects"],
)
async def get_projects(
    _: Annotated[dict, Depends(current_user)],
    customer_id: UUID | None = Query(default=None),
    search: str | None = Query(default=None, min_length=1, max_length=120),
    limit: int = Query(default=25, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> ProjectListResponse:
    items, total = list_projects(
        customer_id=customer_id,
        search=search,
        limit=limit,
        offset=offset,
    )
    return ProjectListResponse(
        items=[ProjectResponse.model_validate(item) for item in items],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post(
    "/projects",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["projects"],
)
async def post_project(
    payload: ProjectCreate,
    user: Annotated[dict, Depends(current_user)],
) -> ProjectResponse:
    try:
        project = create_project(
            actor_user_id=user["id"],
            values=payload.model_dump(),
        )
    except ProjectCustomerError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    return ProjectResponse.model_validate(project)


@router.get(
    "/projects/{project_id}",
    response_model=ProjectResponse,
    tags=["projects"],
)
async def get_project_by_id(
    project_id: UUID,
    _: Annotated[dict, Depends(current_user)],
) -> ProjectResponse:
    try:
        project = get_project(project_id)
    except ProjectNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        ) from None
    return ProjectResponse.model_validate(project)


@router.patch(
    "/projects/{project_id}",
    response_model=ProjectResponse,
    tags=["projects"],
)
async def patch_project(
    project_id: UUID,
    payload: ProjectUpdate,
    user: Annotated[dict, Depends(current_user)],
) -> ProjectResponse:
    try:
        project = update_project(
            actor_user_id=user["id"],
            project_id=project_id,
            values=payload.model_dump(exclude_unset=True),
        )
    except ProjectNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        ) from None
    except ProjectCustomerError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    return ProjectResponse.model_validate(project)