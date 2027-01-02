import { useEffect, useState } from "react";

const LOCALES = { en: "en-US", pt: "pt-BR" } as const;
// Fuso de Belo Horizonte / Brasília (UTC-3), independente do fuso do dispositivo.
const BH_TIME_ZONE = "America/Sao_Paulo";
const SYNC_TIMEOUT_MS = 5_000;
const RESYNC_INTERVAL_MS = 5 * 60_000;

const BH_PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
    timeZone: BH_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
});

const WEEKDAY_TO_INDEX: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
};

type BrazilTimeParts = {
    hour: number;
    minute: number;
    weekday: number; // 0 = domingo ... 6 = sábado, em BH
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

// Alguns Macs têm o relógio manual ajustado para a hora local de BH mas com o fuso
// do sistema em outro lugar, o que deixa o Date.now() (epoch UTC) deslocado.
// Sincronizamos o instante real (UTC) com uma rede externa e, depois disso, o
// relógio anda por performance.now() (monotônico), independente do relógio do SO.
let syncedUtcAnchor: number | null = null;
let perfAnchor = 0;
let syncPromise: Promise<boolean> | null = null;
const listeners = new Set<() => void>();

function nowMs(): number {
    if (syncedUtcAnchor !== null) {
        return syncedUtcAnchor + (performance.now() - perfAnchor);
    }
    return Date.now();
}

async function fetchServerUtcMs(): Promise<number> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);

    try {
        const response = await fetch("https://www.cloudflare.com/cdn-cgi/trace", {
            cache: "no-store",
            signal: controller.signal,
        });
        if (!response.ok) throw new Error("clock sync failed");

        const text = await response.text();
        const tsLine = text.split("\n").find((line) => line.startsWith("ts="));
        const tsSeconds = Number(tsLine?.slice(3));
        if (!Number.isFinite(tsSeconds) || tsSeconds <= 0) throw new Error("invalid timestamp");

        return tsSeconds * 1000;
    } finally {
        clearTimeout(timeout);
    }
}

function syncClock(): Promise<boolean> {
    if (syncPromise) return syncPromise;

    syncPromise = fetchServerUtcMs()
        .then((serverUtc) => {
            syncedUtcAnchor = serverUtc;
            perfAnchor = performance.now();
            listeners.forEach((listener) => listener());
            return true;
        })
        .catch(() => false)
        .finally(() => {
            syncPromise = null;
        });

    return syncPromise;
}

function useCurrentTime(): Date {
    const [now, setNow] = useState(() => new Date(nowMs()));

    useEffect(() => {
        let active = true;
        let timer: ReturnType<typeof setTimeout>;
        let lastSyncAttempt = 0;

        const scheduleTick = () => {
            const untilNextMinute = 60_000 - (nowMs() % 60_000);
            timer = setTimeout(tick, untilNextMinute);
        };

        const tick = () => {
            if (!active) return;
            setNow(new Date(nowMs()));
            // Se ainda não sincronizou (ex.: estava offline), tenta de novo no próximo minuto.
            if (syncedUtcAnchor === null && Date.now() - lastSyncAttempt > RESYNC_INTERVAL_MS) {
                lastSyncAttempt = Date.now();
                void syncClock();
            }
            scheduleTick();
        };

        const onSync = () => {
            if (active) setNow(new Date(nowMs()));
        };
        listeners.add(onSync);

        lastSyncAttempt = Date.now();
        void syncClock();
        scheduleTick();

        const resyncInterval = setInterval(() => {
            void syncClock();
        }, RESYNC_INTERVAL_MS);

        return () => {
            active = false;
            clearTimeout(timer);
            clearInterval(resyncInterval);
            listeners.delete(onSync);
        };
    }, []);

    return now;
}

// pt: "14:32"   en: "2:32 PM"
// Sempre a hora atual de Belo Horizonte, mesmo com o Mac em outro fuso/relógio desalinhado.
export function useLocalTime(language: string): string {
    const now = useCurrentTime();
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

export function getStatusByLocalTime(language: string, now?: Date): string {
    const t = STATUS[language as "en" | "pt"] ?? STATUS.en;
    const { hour, minute, weekday } = getBrazilTimeParts(now ?? new Date(nowMs()));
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
