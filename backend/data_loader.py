import scraper
import time, random
import json
import psycopg
from psycopg import Cursor
import os
from dotenv import load_dotenv
load_dotenv()


# CREATE TABLE IF NOT EXISTS food(
#     id SERIAL PRIMARY KEY,
#     product_id TEXT UNIQUE,
#     name TEXT,
#     brand TEXT DEFAULT NULL,
#     store TEXT DEFAULT 'RealCanadianSuperstore',
#     image_url TEXT
# );
# CREATE TABLE IF NOT EXISTS prices(
#     id SERIAL PRIMARY KEY,
#     food_id INT REFERENCES food(id),
#     price NUMERIC(10,2),
#     time TIMESTAMP DEFAULT NOW(),
#     package_sizing TEXT
# );


# WITH inserted AS (
#     INSERT INTO food (product_id, name, brand, image_url) VALUES (%s, %s, %s, %s)
#     ON CONFLICT (product_id) DO NOTHING
#     RETURNING id
# ), 
# new_food AS (
#     SELECT id FROM inserted
#     UNION ALL
#     SELECT id FROM food WHERE product_id = %s 
#     AND NOT EXISTS (SELECT 1 FROM inserted)
# )

# INSERT INTO prices (food_id, price, package_sizing) 
# SELECT nf.id, %s, %s FROM new_food nf
# WHERE NOT EXISTS (
#     SELECT 1 FROM(
#         SELECT price FROM prices WHERE food_id = nf.id
#         ORDER BY time DESC LIMIT 1
#     ) last
#     WHERE last.price IS NOT DISTINCT FROM %s
# )
# ON CONFLICT DO NOTHING
# RETURNING price

def create_tables():
    with psycopg.connect(host="localhost", dbname="postgres", user="postgres", password="1234") as conn:
        with conn.cursor() as cur:
            #creating tables
            cur.execute("""
                -- create tables
                CREATE TABLE IF NOT EXISTS items (
                    id TEXT,
                    name TEXT,
                    image_url TEXT,
                    brand TEXT,
                    store_id INT REFERENCES stores(id),
                    package_sizing TEXT,
                        
                    PRIMARY KEY (id, store_id)
                );
                
                CREATE TABLE IF NOT EXISTS prices (
                    item_id TEXT,
                    store_id INT,
                    price NUMERIC(10,2),
                    time TIMESTAMP DEFAULT NOW(),
                    
                    FOREIGN KEY (item_id, store_id) REFERENCES items(id, store_id),
                    PRIMARY KEY (item_id, store_id, time)
                );
                
                -- procedures
                CREATE OR REPLACE PROCEDURE insert_store(p_store TEXT)
                LANGUAGE plpgsql
                AS $$
                BEGIN
                    CREATE TABLE IF NOT EXISTS stores(
                        id SERIAL PRIMARY KEY,
                        store_name TEXT UNIQUE
                    );
                    INSERT INTO stores(store_name) VALUES (p_store);
                END;
                $$;
                
                CREATE OR REPLACE PROCEDURE insert_item_prices(data jsonb, p_store INT)
				LANGUAGE plpgsql
                AS $$
                BEGIN
                    -- insert item
    				WITH parsed AS (
                        SELECT
                            item->>'productId' AS id,
                            item->>'title' AS name,
                            item->'productImage'->0->>'imageUrl' AS image_url,
                            item->>'brand' AS brand,
                            p_store AS store_id,
                            item->>'packageSizing' AS package_sizing
                        FROM jsonb_array_elements(data) AS item
                    )

                    INSERT INTO items (id, name, image_url, brand, store_id, package_sizing)
                    SELECT id, name, image_url, brand, store_id, package_sizing FROM parsed
                    ON CONFLICT (id, store_id) DO UPDATE SET
                        name = EXCLUDED.name,
                        image_url = EXCLUDED.image_url,
                        package_sizing = EXCLUDED.package_sizing;

                    -- insert price
                    WITH parsed AS (
                        SELECT
                            item->>'productId' AS item_id,
                            p_store AS store_id,
                            (item->'pricing'->>'price')::numeric AS price
                        FROM jsonb_array_elements(data) AS item
                    )
					INSERT INTO prices (item_id, store_id, price)
					SELECT item_id, store_id, price FROM parsed;
					
					EXCEPTION
	            	    WHEN OTHERS THEN
                            WITH parsed AS (
                                SELECT
                                    item->>'productId' AS item_id,
                                    item->>'title' AS name,
                                    p_store AS store_id
                                FROM jsonb_array_elements(data) AS item
                            )
                            INSERT INTO logs (item_id, name, store_id, error)
                            SELECT item_id, name, store_id, SQLERRM FROM parsed;
				            RAISE EXCEPTION 'INSERT ERROR %', SQLERRM;
                END;
                $$;
            """)



def insert_items(cur:Cursor, data:list, storeNum:int):
    #batch insert
    query = """
        CALL insert_item_prices(%s, %s)
    """

    cur.execute(query, (json.dumps(data), storeNum))

    # rows = [(i["productId"], i["title"], i["brand"], i["productImage"][0]["imageUrl"], i["productId"], i["pricing"]["price"], i["packageSizing"], i["pricing"]["price"]) for i in data]

    # cur.executemany(query, rows, returning=True)

    # def normalize(tup, num):
    #     if tup:
    #         return tup[0]
    #     else:
    #         print(f"CONFLICT DETECTED. ITEM {num} DROPPED")
    # [normalize(cur.fetchone(), i) for i, _ in enumerate(cur.results())]
    # returned = [normalize(cur.fetchone(), i) for i, _ in enumerate(cur.results())]


user = os.getenv("DB_USER")
password = os.getenv("DB_PASSWORD")

def main():
    create_tables()

    STORES = {
        "loblaw": 3,
        "nofrills": 2,
        "superstore": 1,
        
        
    }

    num = 0
    max_attempts = 3
    with psycopg.connect(host="localhost", dbname="postgres", user=user, password=password) as conn:
        with conn.cursor() as cur:
            for store in STORES.keys():
                page = 0 #80 max
                print(store, STORES[store], type(STORES[store]))
                while True:
                    try:
                        if page > 0 and page % 15 == 0:
                            long_break = random.randint(30, 60)
                            print(f"taking a {long_break}s break to avoid detection")
                            time.sleep(long_break)

                        query: dict | None = None
                        for attempt in range(max_attempts):
                            try:
                                query = scraper.query_pc(pc_store_brand=store, page=page+1)

                                if query is not None:
                                    break

                                wait = (2**attempt) * random.randint(15, 25)
                                print(f"NO DATA RETURNED. CHECK CONNECTION OR RATE LIMITS. RETRYING IN {wait}s...")
                                time.sleep(wait)

                            except Exception as e:
                                print(f"REQUEST ERROR: {e}")
                                time.sleep(10)

                        if query == None:
                            print("NO DATA RETURNED AFTER RETRIES. STOPPING TO SAVE IP REP")
                            break

                        try:
                            section = query["layout"]["sections"]["productListingSection"]
                            info = section["components"][0]["data"]["productGrid"]["productTiles"]

                            if not info:
                                print(f"something went wrong: info access in scraper. components: {section["components"]}")
                                break

                            for item in info:
                                item["store"] = STORES[store]
                                title = item.get("title", "NONE")
                                price = item.get("pricing", {}).get("price", "NONE") #just in case default to none so no errors
                                print(f"{num} - {title}: ${price}") #i["title"], i["pricing"]["price"]
                                num += 1
                            

                            insert_items(cur, info, STORES[store])
                            conn.commit()
                            page += 1

                            time.sleep(random.uniform(5.0, 20.0)) # 5 - 20 sec intervals to prevent rate limits/detection

                        except (KeyError, IndexError) as e:
                            print(f"something went wrong: scraper info data structure changed or page empty: {e}")
                            break
                    except Exception as e:
                        conn.rollback()
                        print(f"ERROR: {e}")
                        exit()

if __name__ == "__main__":
    main()