import uvicorn
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from schemas import ItemSchema

from crud import get_popular_items, get_items, get_item_filters, get_item
from database import get_db

app = FastAPI()

origins = [
    "http://localhost:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.get("/", response_model=list[ItemSchema])
def get_popular(random: bool = False, db = Depends(get_db)):
    return get_popular_items(db=db, random=random)



@app.get("/search", response_model=list[ItemSchema])
def search_items(query: str = "", filters: str = "", page: int = 0, page_size: int = 0, db = Depends(get_db)):
    return get_items(db=db, search_query=query, filter=filters, page=page, page_size=page_size)


@app.get("/search/filters", response_model=dict)
def get_filters(db = Depends(get_db)):
    return get_item_filters(db=db)


@app.get("/p/{item_id}", response_model=list[ItemSchema])
def item(item_id: str = "", db = Depends(get_db)):
    return get_item(db=db, item_id=item_id)



uvicorn.run(app, host='0.0.0.0', port=8000)