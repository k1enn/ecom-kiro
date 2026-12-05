from typing import Annotated, Literal

from pydantic import BaseModel, Field, NonNegativeInt, PositiveInt, StringConstraints, model_validator

from backend.seed import SEED_DIR

NonBlank = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


def list_images() -> list[str]:
    return sorted(f"images/{p.name}" for p in (SEED_DIR / "images").glob("*.jpg"))


class ProductIn(BaseModel):
    name: NonBlank
    category: Literal["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
    grade: Literal["A", "B", "C", "Parts"]
    battery: Annotated[int, Field(ge=0, le=100)] | None = None
    price: NonNegativeInt
    stock: NonNegativeInt
    description: str = ""
    image: str | None = None

    @model_validator(mode="after")
    def check(self):
        if (self.battery is None) != (self.category == "phu-kien"):
            raise ValueError("battery is required, except for phu-kien where it must be null")
        if self.image is not None and self.image not in list_images():
            raise ValueError("image must be one of GET /api/images")
        return self


class Customer(BaseModel):
    name: NonBlank
    phone: NonBlank
    email: NonBlank
    address: NonBlank


class Line(BaseModel):
    product_id: str
    quantity: PositiveInt


class OrderIn(BaseModel):
    customer: Customer
    items: Annotated[list[Line], Field(min_length=1)]
