import { useNavigate } from 'react-router-dom'

import homeLogo from '../assets/homeLogo.png'
import accountIcon from '../assets/favoriteIcon.png'
import Navigation from './Navigation.tsx'

export default function Header() {
    const navigate = useNavigate()
    
    return (
        <header className='header'>
            <div className='logo'>
                <img src={homeLogo} alt="logo" onClick={() => {navigate("/")}}/>
            </div>

            <Navigation />

            <div className='account'>
                <img src={accountIcon} alt='account icon'/>
                <a>My Account</a>
            </div>
        </header>
    )
}