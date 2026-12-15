
import {
    useDispatch,
    useSelector,
    type TypedUseSelectorHook,
} from 'react-redux'

import type {
    AppDispatch,
    RootState,
} from './store'

// Typed versions of the react-redux hooks. Use these instead of plain
// useDispatch/useSelector so thunks and state are fully typed.
export const useAppDispatch = () => useDispatch<AppDispatch>()

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
