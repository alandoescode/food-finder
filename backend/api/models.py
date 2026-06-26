from sqlalchemy import String, Integer, Numeric, DateTime, ForeignKey, ForeignKeyConstraint, func
from sqlalchemy.orm import declarative_base, Mapped, mapped_column, relationship
from decimal import Decimal
from datetime import datetime

Base = declarative_base()

class Store(Base):
    __tablename__ = "stores"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    store_name: Mapped[str] = mapped_column(String)
    store_image: Mapped[str | None] = mapped_column(String)

    items: Mapped[list["Item"]] = relationship(
        back_populates="store",
    )

class Item(Base):
    __tablename__ = "items"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str | None] = mapped_column(String)
    image_url: Mapped[str | None] = mapped_column(String)
    brand: Mapped[str | None] = mapped_column(String)

    store_id: Mapped[int] = mapped_column(Integer, ForeignKey("stores.id"), index=True, primary_key=True)
    package_sizing: Mapped[str | None] = mapped_column(String)

    prices: Mapped[list["Price"]] = relationship(
        back_populates="item",
        cascade="all, delete-orphan",
        order_by="Price.time.desc()"
    )

    store: Mapped["Store"] = relationship(
        back_populates="items",
    )

class Price(Base):
    __tablename__ = "prices"

    item_id: Mapped[str] = mapped_column(
        String,
        primary_key=True
    )

    price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
    )

    store_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    time: Mapped[datetime] = mapped_column(
        DateTime,
        server_default=func.now(),
        primary_key=True
    )

    __table_args__ = (
        ForeignKeyConstraint(
            ["item_id", "store_id"],
            ["items.id", "items.store_id"]
        ),
    )

    item: Mapped["Item"] = relationship(
        back_populates="prices"
    )