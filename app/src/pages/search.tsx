import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import api from '../api.ts'
import type { Product } from "../components/ProductTile.tsx"

import Searchbar from "../components/Searchbar.tsx"
import ProductTile from "../components/ProductTile.tsx"

interface Filters {
    categories: string[], 
    locations: string[], 
    brands: string[], 
    stores: string[]
}

// TODO: MAKE ACTUAL PAGES INSTEAD OF LOAD MORE
export default function Search(){
    const [searchParams] = useSearchParams()
    const searchQuery = searchParams.get('query') || ""

    const [tiles, setTiles] = useState<Product[]>([])

    const pageSize = 20 // # of items to load at once
    const [page, setPage] = useState(1)
    const [curFilter, setCurFilter] = useState<string>()
    const STORES: Record<string, number> = {
        "Loblaws": 3,
        "NoFrills": 2,
        "RealCanadianSuperstore": 1,
    }

    async function makeTiles(currentPage: number) {
        try {
            const response: {data: Product[]} = await api.get('/search', {
                params: {
                    query: searchQuery,
                    filters: curFilter!, //only store for now (can change to array for multiple later)
                    page: currentPage,
                    page_size: pageSize,
                }
            });
        
            const newTiles = response.data
            console.log(response.data)
            if (response.data.length != 0) {
                setTiles(prev => [...prev, ...newTiles])
                setPage(prev => prev + 1)
            }
            
        } catch (error) {
            console.error("error fetching items", error);
        }
    }


    const [filters, setFilters] = useState<Filters | null>(null)
    useEffect(() => {
        async function getFilters() {
            try {
                const response: Filters = (await api.get("/search/filters")).data
                setFilters(response)
            } catch (error) {
                console.error("error fetching filters", error);
            }
        }

        getFilters()
    }, [])

    useEffect(() => {
        setTiles([])
        setPage(1)
        makeTiles(1)
        console.log(page, pageSize, tiles)
    }, [searchQuery, curFilter])

    return (
        <>
        <div className="search-container">
            <h2 id="search-results">Search Results</h2>
            <Searchbar/>
        </div>
        
        <div className="body-container">
            <div className="filter">
                <h2>Define Results

                </h2>
                <div>Category
                    {filters?.categories}
                </div>
                <div>Location
                    {filters?.locations}
                </div>
                <div>Brand
                    {/* {filters?.brands || [].map((brand) => (
                        <p>{brand}</p>
                    ))} */}
                </div>
                <div>Price
                    
                </div>
                <div>Store
                    {filters?.stores.map((store) => (
                        <p onClick={() => setCurFilter(store)}>{store}</p>
                    ))}
                </div>
            </div>
            
            <div className="item-container">
                <h2>Found {} results</h2>
                <div className="productTile-container">
                    {tiles.map(
                        (item: Product) => <ProductTile item={item}/> //add key later ig
                    )}
                </div>
            </div>
        </div>

        <button onClick={() => {makeTiles(page); console.log(page, pageSize, tiles)}}>Load more</button>
        </>
    )
}