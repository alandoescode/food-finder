import './App.css'
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom"

import Home from "./pages/home.tsx"
import Search from './pages/search.tsx'
import Product from './pages/product.tsx'
import Header from './components/Header.tsx'

function App() {
  return (
    <Router>
      <Header/>
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/search' element={<Search/>}/>
        <Route path='/p/:item_id' element={<Product/>}/>
      </Routes>
    </Router>
  )
}

export default App
