import { useEffect, useState } from "react"
import ProductTile, { type Product } from "./ProductTile.tsx"
import api from '../api.ts'
import Chart from './Chart.tsx'


export default function Popular() {
    const [items, setItems] = useState<Product[]>([])

    async function getItem(p_random: boolean = false) {
        try {
            const response = await api.get('/', {
                params: {
                    random: p_random
                }
            });
            setItems(response.data)
        } catch (error) {
            console.error("error fetching items", error);
        }
    };

    useEffect(() => {
        getItem();
    }, []);

    console.log(items)

    return (
        <>
            <Chart products={items}/>
            <div className="popular-container">
                <h3>Popular</h3>
                <button onClick={() => getItem(true)}>Randomize</button>
            </div>
            <div className="productTile-container">
                {items.map(item => <ProductTile item={item}/>)}
            </div>
        </>
    )
}