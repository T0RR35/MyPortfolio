import { useEffect, useState } from "react";

const LOCALES = { en: "en-US", pt: "pt-BR" } as const;
const untilNextMinute = () => 60_000 - (Date.now() % 60_000);
// Fuso de Belo Horizonte / Brasília (UTC-3), independente do fuso do dispositivo.
const BH_TIME_ZONE = "America/Sao_Paulo";

const BH_PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
    timeZone: BH_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
});

type BrazilTimeParts = {
    hour: number;
    minute: number;
    weekday: number; // 0 = domingo ... 6 = sábado, no fuso de BH
};

const WEEKDAY_TO_INDEX: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
};

function getBrazilTimeParts(now: Date): BrazilTimeParts {
    const values: Record<string, string> = {};

    for (const part of BH_PARTS_FORMATTER.formatToParts(now)) {
        values[part.type] = part.value;
    }

    return {
        hour: Number(values.hour),
        minute: Number(values.minute),
        weekday: WEEKDAY_TO_INDEX[values.weekday] ?? 0,
    };
}

// pt: "14:32"   en: "2:32 PM"
// Sempre em Belo Horizonte, mesmo que o Mac esteja em outro fuso horário.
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
        timeZone: BH_TIME_ZONE,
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
    const { hour, minute, weekday } = getBrazilTimeParts(now);
    const totalMinutes = hour * 60 + minute;

    // 23:30 -> 07:30 (horário de BH)
    if (totalMinutes >= 23 * 60 + 30 || totalMinutes < 7 * 60 + 30) {
        return t.asleep;
    }

    const isWeekend = weekday === 0 || weekday === 6;
    if (isWeekend) {
        return t.weekend;
    }

    // Segunda a sexta (horário de BH)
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

    const isTuesday = weekday === 2;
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
