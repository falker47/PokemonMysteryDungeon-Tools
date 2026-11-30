import { createContext, useContext } from 'react';

export const LanguageContext = createContext(null);

// Languages of this app's interface and question data.
export const QUIZ_LANGUAGES = ['en', 'it'];

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
