import { useNavigate } from 'react-router-dom'
import { useState } from "react"

import searchVector from '../assets/searchVector.png'
import findIcon from '../assets/findIcon.png'

export default function Searchbar() {
    const navigate = useNavigate()
    const [query, setQuery] = useState("")

    return (
        <form onSubmit={(event) => {event.preventDefault(); navigate(`/search?query=${query}`)}} className='searchbar-container'>
            <div className='searchbar'>
                <img src={searchVector} />
                <input type="search" value={query} onChange={(txt) => setQuery(txt.target.value)} placeholder='Search for a product or brand...'/>
            </div>

            <select>
                <option value="all stores">All Stores</option>
                {/* more store options */}
            </select>

            <select>
                <option value="all stores">Any Category</option>
                {/* more store options */}
            </select>

            <select>
                <option value="all stores">Nationwide</option>
                {/* more store options */}
            </select>

            <button type='submit'>Find
                <img src={findIcon} />
            </button>
        </form>
    )
}