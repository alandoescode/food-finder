import Searchbar from './Searchbar.tsx'
import CategoryFilter from './CategoryFilter.tsx'

export default function Header() {
    return (
        <div id='info-container'>
            <div className="info">
                <h1 className="infoTitle">Data Driven Grocery Tracker Project</h1>
                <p className="infoDesc">We check 64 retailers every day, and more are on the way.</p>
                
            </div>
            
            <Searchbar />

            <div className='category-container'>
                {/* <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter />
                <CategoryFilter /> */}
            </div>
        </div>
    )
}