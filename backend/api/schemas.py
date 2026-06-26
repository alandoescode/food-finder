from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime
from decimal import Decimal

class PriceSchema(BaseModel):
    item_id: str
    price: Decimal
    store_id: int
    time: datetime
    

    model_config = ConfigDict(from_attributes=True)


class StoreSchema(BaseModel):
    # id: int
    store_name: Optional[str] = None
    store_image: Optional[str] = None


class ItemSchema(BaseModel):
    id: str
    name: Optional[str] = None
    image_url: Optional[str] = None
    brand: Optional[str] = None

    store_id: Optional[int] = None
    package_sizing: Optional[str] = None

    store: Optional[StoreSchema] = None
    prices: List[PriceSchema] = []

    model_config = ConfigDict(from_attributes=True)