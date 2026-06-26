import { useEffect, useState } from 'react'
import api from '../api.ts'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { type Product } from '../components/ProductTile.tsx'
import { normalizeTime } from '../functions.ts'
import Chart from '../components/Chart.tsx'

export default function Product() {
    const [searchParams] = useSearchParams()
    const store_id = searchParams.get("store_id")

    const { item_id } = useParams()

    const [product, setProduct] = useState<Product>()
    const [otherProducts, setOtherProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    useEffect(() => {
        async function getItem(id: string, store_id: string) {
            try {
                const response: {data: Product[]} = await api.get(`/p/${id}`, {
                    params: {
                        store_id: store_id
                    }
                })

                console.log(response.data)

                // response.data.forEach(item => {
                //     if (item.store_id.toString() == store_id) {
                //         setProduct(item)
                //     } else {
                //         setOtherProducts(prev => [...prev, item])
                //     }
                // });

                const mainProduct = response.data.find(item => item.store_id.toString() === store_id);
                const others = response.data.filter(item => item.store_id.toString() !== store_id);

                if (mainProduct) setProduct(mainProduct);
                setOtherProducts(others);
                
                setLoading(false)
            } catch (error) {
                console.error("error fetching new page", error)
            }
        }

        if (item_id && store_id) {
            getItem(item_id, store_id)
        } else {
            console.error(`id or store_id not provided when fetching product, check api/url (id: ${item_id}, store_id: ${store_id})`)
        }
    }, [item_id, store_id])

    
    return (
        <>
            {!loading && <ProductView product={product!}/>}
            {!loading && <Chart products={[product!, ...otherProducts]} mainProduct={product!}/>}
            <h2>similar products</h2>
            {otherProducts?.map((item) => <SimilarProduct product={item}/>)}
        </>
    )
}


function ProductView( {product} : {product: Product} ) {
    return (
        <div className='product-view-container'>
            <img src={product.image_url} />

            <div className='product-info-container'>
                <h1>{product.name}</h1>

                <h3>store</h3>
                <h4>{product.store.store_name}</h4>

                <h3>price</h3>
                <h1 className='price-tag'>${product.prices[0]?.price}</h1>

                <h3>package sizing</h3>
                <p>{product.package_sizing}</p>
            </div>
        </div>
    )
}


function SimilarProduct({ product }: { product: Product }) {
    let recordedTime, timeDiff
    try {
        recordedTime = new Date(product.prices[0]!.time)
        timeDiff = normalizeTime({recordedTime})
    } catch (error) {
        console.log(error, product)
    }
    
    
    return (
        <>
            
            <Link className='similar-product-container'
                to={`/p/${product.id}?store_id=${product.store_id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
            >
                <img src={product.image_url}/>

                <div className='similar-info-container'>
                    <h2>{product.name}</h2>
                    <h5>${product.prices[0]?.price}</h5>
                    <p>{product.package_sizing}</p>
                    
                </div>
                <p className='similar-info-time'>{timeDiff} ago</p>
                <img className='similar-info-logo' src={`../${product.store.store_image}`}/>
            </Link>
        </>
    )
}