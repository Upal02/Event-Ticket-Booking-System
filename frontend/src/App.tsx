
import { BrowserRouter } from 'react-router-dom'

import CursorGlow from './components/common/CursorGlow'
import { CityProvider } from './context/CityProvider'
import AppRouter from './routes/AppRouter'

function App() {
    return (
        <CityProvider>
            <BrowserRouter>
                <CursorGlow>
                    <AppRouter />
                </CursorGlow>
            </BrowserRouter>
        </CityProvider>
    )
}

export default App
