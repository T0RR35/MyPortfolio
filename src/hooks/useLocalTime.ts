import { useEffect, useState } from "react";

const LOCALES = { en: "en-US", pt: "pt-BR" } as const;
const untilNextMinute = () => 60_000 - (Date.now() % 60_000);

// pt: "14:32"   en: "2:32 PM"
// Usa o fuso horário do dispositivo (sem forçar o fuso do Brasil).
export function useLocalTime(language: string): string {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;

        const tick = () => {
            setNow(new Date());
            timer = setTimeout(tick, untilNextMinute());
        };

        timer = setTimeout(tick, untilNextMinute());
        return () => clearTimeout(timer);
    }, []);

    const locale = LOCALES[language as keyof typeof LOCALES] ?? LOCALES.en;
    return new Intl.DateTimeFormat(locale, {
        hour: "numeric",
        minute: "2-digit",
    }).format(now);
}

const STATUS = {
    en: {
        asleep: "Probably asleep",
        morning: "Starting the day",
        working: "At work",
        studying: "Studying",
        available: "Available",
        lunch: "Having lunch",
        gym: "Probably at the gym",
        offline: "Off the clock",
        weekend: "Weekend - probably available",
    },
    pt: {
        asleep: "Provavelmente dormindo",
        morning: "Começando o dia",
        working: "No trabalho",
        studying: "Estudando",
        available: "Disponível",
        lunch: "Almoçando",
        gym: "Provavelmente na academia",
        offline: "Fora do expediente",
        weekend: "Fim de semana - possivelmente disponível",
    },
};

export function getStatusByLocalTime(language: string, now: Date = new Date()): string {
    const t = STATUS[language as "en" | "pt"] ?? STATUS.en;
    const hour = now.getHours();
    const minute = now.getMinutes();
    const day = now.getDay();
    const totalMinutes = hour * 60 + minute;

    // 23:30 -> 07:30
    if (totalMinutes >= 23 * 60 + 30 || totalMinutes < 7 * 60 + 30) {
        return t.asleep;
    }

    const isWeekend = day === 0 || day === 6;
    if (isWeekend) {
        return t.weekend;
    }

    // Monday to Friday
    if (totalMinutes < 8 * 60) {
        return t.morning;
    }
    if (hour === 12 && minute < 40) {
        return t.lunch;
    }
    if (totalMinutes < 14 * 60) {
        return t.working;
    }

    if (totalMinutes >= 22 * 60 + 30) {
        return t.offline;
    }

    const isTuesday = day === 2;
    if (isTuesday) {
        if (totalMinutes >= 17 * 60) {
            return t.studying;
        }
        return t.available;
    }

    if (totalMinutes >= 19 * 60) {
        return t.studying;
    }
    if (totalMinutes >= 17 * 60) {
        return t.gym;
    }

    return t.available;
}
