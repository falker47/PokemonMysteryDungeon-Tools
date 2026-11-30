import { useState } from 'react';
import { readLang, saveLang } from '@shared/lang.js';
import { translations, natureTranslations, gameVersionTranslations } from '../utils/translations';
import { LanguageContext, QUIZ_LANGUAGES } from './language-context';

export function LanguageProvider({ children }) {
    // Shared with the hub and the Save Editor; de, es and fr show English here.
    const [language, setLanguageState] = useState(() => readLang(QUIZ_LANGUAGES));

    const setLanguage = (lang) => {
        setLanguageState(lang);
        saveLang(lang);
    };

    const t = (key) => translations[language][key] || key;

    const translateNature = (nature) => {
        if (!nature) return null;
        if (language === 'en') return nature;
        return natureTranslations[nature] || nature;
    };

    const translateGame = (gameId) => {
        const game = gameVersionTranslations[gameId];
        if (!game) return gameId;
        return game[language];
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, translateNature, translateGame }}>
            {children}
        </LanguageContext.Provider>
    );
}
