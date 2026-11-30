import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@shared/tokens.css'
import './index.css'
import { SaveEditor } from './components/SaveEditor'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <SaveEditor />
    </StrictMode>,
)
