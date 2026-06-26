from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload, selectinload, load_only

from models import Item, Store



def get_items(db: Session, search_query: str, filter: str, page: int, page_size: int, sort: str = "Alphabetical"):
    search_query = search_query.strip()

    query = select(Item)#.options(
    #     load_only(Item.id, Item.name, Item.image_url, Item.brand), #general info
    #     joinedload(Item.store),
    #     selectinload(Item.prices)
    # )

    print(f"SEARCH QUERY: {search_query}")
    if search_query:
        query = query.where(Item.name.icontains(search_query) | Item.brand.icontains(search_query))

    if filter:
        query = query.where((Item.store.has(Store.store_name == filter)))

    query = query.limit(page_size).offset((page-1) * page_size)
    
    items = db.execute(query).scalars().all()

    return items


def get_item(db: Session, item_id: str):
    query = select(Item).where(Item.id == item_id)

    items = db.execute(query).scalars().all()
    return items


def get_popular_items(db: Session, random: bool):
    query = select(Item)
    if random:
        query = query.order_by(func.random())
    else:
        query = query.order_by(Item.id.asc())
    
    query = query.limit(10) #TODO: change to actually popular items
    items = db.execute(query).scalars().all()
    return items


def get_item_filters(db: Session):
    filters = {}
    filters["brands"] = db.execute(select(Item.brand).distinct()).scalars().all()
    filters["stores"] = db.execute(select(Store.store_name).distinct()).scalars().all()
    return filters