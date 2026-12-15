
import { BrowserRouter } from 'react-router-dom'

import CursorGlow from './components/common/CursorGlow'
import { CityProvider } from './context/CityProvider'
import AppRouter from './routes/AppRouter'

// Root component: wires up app-wide providers around the router.
// CityProvider exposes the selected city (stored in Redux) through the
// useCity() context hook, BrowserRouter
// enables URL routing, and CursorGlow adds the decorative cursor effect.
// All page selection happens in AppRouter.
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
