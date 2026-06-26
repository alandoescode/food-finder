import favoriteIcon from '../assets/favoriteIcon.png'
import { useNavigate } from 'react-router-dom'
import { normalizeTime } from '../functions.ts'


export interface Product {
    id: string,
    name: string,
    image_url: string,
    brand: string,
    store_id: number,
    package_sizing: string,
    favorited: string | null, //TODO: implement later

    prices: Array<{
        item_id: string,
        price: string,
        time: string
    }>

    store: {
        store_name: string,
        store_image: string
    }
}


export default function ProductTile({ item }: { item: Product }) {
    const navigate = useNavigate()

    // const sortedPrices = item.prices.sort((a, b) => {
    //     const timeA = new Date(a.time).getTime()
    //     const timeB = new Date(b.time).getTime()

    //     return timeA - timeB
    // })

    const daysLowestPrice = null
    // const latestPrice = Math.max(...item.prices.map(info => new Date(info.time).getTime()))

    //useless code, nevertheless it will exist.
    const latestPrice = item.prices.length > 0 ? item.prices.reduce((latest, current) => 
        new Date(current.time) > new Date(latest.time) ? current : latest
    ) : null

    const recordedTime = latestPrice ? new Date(latestPrice.time) : null
    const timeDiff = recordedTime ? normalizeTime({recordedTime}) : null

    return (
        <div className="productTile" onClick={() => navigate(`/p/${item.id}?store_id=${item.store_id}`)}>
            <div className="productTile-image-container">
                <img className="product-image" src={item.image_url}></img>
                <img className="favorite-icon" src={item.favorited ? favoriteIcon /*REPLACE WITH COLORED FAVORITED ICON*/: favoriteIcon}></img> 
                <img className="store-image" src={item.store.store_image}></img>
            </div>

            <p className="name">{item.name}</p>
            {item.brand && <p className="brand">{item.brand}</p>}
            
            <div className="productTile-body">
                <p className="price">${latestPrice && latestPrice.price}</p>
                <p className="time">{timeDiff} ago</p>
            </div>
            {daysLowestPrice && <p className="lowest-price-indicator">Lowest price in {daysLowestPrice}+ days</p>}
        </div>
    )
}