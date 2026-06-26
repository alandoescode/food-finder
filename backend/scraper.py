# import requests
from curl_cffi import requests
import json
import uuid
import random
from datetime import datetime as dt
from fake_useragent import UserAgent

ua = UserAgent(browsers=['Chrome', 'Google', 'Firefox', 'Edge', 'Opera', 'Safari'])
pc_api_url = "https://api.pcexpress.ca/pcx-bff/api/v2/listingPage/27985" #"https://api.pcexpress.ca/pcx-bff/api/v2/products/search"

def query_pc(pc_store_brand, page=1) -> dict | None:
    pc_headers = {
        "Host": "api.pcexpress.ca",
        "Sec-Ch-Ua": '"Chromium";v="125", "Not.A/Brand";v="24"',
        "Is-Helios-Account": "false",
        "X-Application-Type": "Web",
        "X-Preview": "false",
        "X-Apikey": "C1xujSegT5j3ap3yexJjqhOfELwGKYvz",
        "Accept-Language": "en",
        "Sec-Ch-Ua-Mobile": "?0",
        "Is-Iceberg-Enabled": "true",
        # "User-Agent": ua.random, #Mozilla/5.0 (Linux; U; Android 2.2; en-us; Droid Build/FRG22D) AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "X-Channel": "web",
        "Content-Type": "application/json",
        "Origin_session_header": "B",
        "X-Loblaw-Tenant-Id": "ONLINE_GROCERIES",
        "Business-User-Agent": "PCXWEB",
        "Sec-Ch-Ua-Platform": random.choice(['"Windows"', '"macOS"']),
        "Accept": "*/*",
        # "Origin": "https://www.realcanadiansuperstore.ca",
        "Sec-Fetch-Site": "cross-site",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Dest": "empty",
        # "Referer": "https://www.realcanadiansuperstore.ca/",
        "Priority": "u=1, i",
        "Connection": "keep-alive",
        "Site-Banner": pc_store_brand,
    }
    pc_data_query = json.dumps(
        {
            "cart": {"cartId": str(uuid.uuid4())}, #5f034336-4031-41f0-aade-050314cb6c21
            "fulfillmentInfo": {
                "storeId": "1033" if pc_store_brand == "superstore" else "3131" if pc_store_brand == "nofrills" else "1050",
                "pickupType": "STORE",
                "offerType": "ALL",
                "date": str(dt.strftime(dt.now(), "%d%m%Y")),
                "timeSlot": None,
            },
            "listingInfo": {
                "filters": {"search-bar": [""]},
                "sort": {},
                "pagination": {"from": page, "size": 267},
                "includeFiltersInResponse": False,
            },
            "banner": pc_store_brand,
            "userData": {
                "domainUserId": str(uuid.uuid4()), #c0de9603-5588-4e6a-8cb4-0d481182c109
                "sessionId": str(uuid.uuid4()), #de1e6a77-f510-47bf-944c-71bf0cc50745
            },
            # "device": {"screenSize": 1358},
            # "searchRelatedInfo": {
            #     "term": "", #search item
            #     "options": [{"name": "rmp.unifiedSearchVariant", "value": "Y"}],
            # },
        }
    )
    response = requests.post(pc_api_url, headers=pc_headers, data=pc_data_query, impersonate="chrome")
    if response.status_code == 200:
        return response.json()
    else:
        print(f"ERROR STATUS CODE: {response.status_code}")
        print(f"ERROR REASON: {response.reason}")
        print(f"ERROR TEXT: {response.text}")
        return None

# https://www.realcanadiansuperstore.ca/en/food/c/27985
# KEYS = {
#     "Food": "27985",
#     "In-Store Salads": "59222",
#     "Fresh Vegetables": "28195",
#     "Packaged Salad & Dressing": "28196",
#     "Herbs": "28197",

# }
