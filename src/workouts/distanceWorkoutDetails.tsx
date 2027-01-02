export interface DistanceSetItem {
    reps: number;
    distance: number;
    intervalTime: number;
}

export interface DistanceWorkoutResult {
    rounds: number;
    sets: DistanceSetItem[];
    mainSetYardage: number;
    totalDistance: number;
    errorMessage: boolean;
}

function pickRandom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

export const distanceWorkoutDetails = (
    mainSetYardage: number,
    interval: number
): DistanceWorkoutResult | undefined => {
    if (mainSetYardage <= 0) return undefined;

    const target = Math.round(mainSetYardage / 50) * 50;

    type PatternBuilder = (
        yardage: number
    ) => { rounds: number; rawSets: { reps: number; distance: number }[] } | null;

    const patterns: PatternBuilder[] = [
        // 1. Two-part split (e.g., 3x400 + 4x200)
        (yardage) => {
            const longOptions = Array.of(400, 500, 600, 800).filter((d) => d < yardage);
            const shortOptions = Array.of(200, 250, 300);
            if (!longOptions.length) return null;

            const longDist = pickRandom(longOptions);
            const maxLongReps = Math.floor((yardage * 0.75) / longDist);
            if (maxLongReps < 1) return null;

            const longReps = Math.max(1, Math.floor(Math.random() * maxLongReps) + 1);
            const remaining = yardage - longReps * longDist;

            const validShort = shortOptions.filter(
                (d) => remaining >= d && remaining % d === 0
            );
            if (!validShort.length) return null;

            const shortDist = pickRandom(validShort);
            const shortReps = remaining / shortDist;

            return {
                rounds: 1,
                rawSets: [
                    { reps: longReps, distance: longDist },
                    { reps: shortReps, distance: shortDist },
                ],
            };
        },

        // 2. Step-down ladder (e.g., 400 + 300 + 200 + 100 = 1000, repeated N rounds)
        (yardage) => {
            const ladders: number[][] = [
                Array.of(400, 300, 200, 100), // 1000
                Array.of(500, 400, 300, 200, 100), // 1500
                Array.of(500, 400, 300), // 1200
            ];
            const matching = ladders.filter((ladder) => {
                const sum = ladder.reduce((a, b) => a + b, 0);
                return yardage >= sum && yardage % sum === 0;
            });
            if (!matching.length) return null;

            const chosen = pickRandom(matching);
            const sum = chosen.reduce((a, b) => a + b, 0);
            const rounds = yardage / sum;

            return {
                rounds,
                rawSets: chosen.map((distance) => ({
                    reps: 1,
                    distance,
                })),
            };
        },

        // 3. Pyramid (e.g., 100 - 200 - 300 - 200 - 100 = 900)
        (yardage) => {
            const pyramids: number[][] = [
                Array.of(100, 200, 300, 200, 100), // 900
                Array.of(100, 200, 400, 200, 100), // 1000
                Array.of(100, 200, 200, 200, 100), // 800
            ];
            const matching = pyramids.filter((p) => {
                const sum = p.reduce((a, b) => a + b, 0);
                return yardage >= sum && yardage % sum === 0;
            });
            if (!matching.length) return null;

            const chosen = pickRandom(matching);
            const sum = chosen.reduce((a, b) => a + b, 0);
            const rounds = yardage / sum;

            return {
                rounds,
                rawSets: chosen.map((distance) => ({
                    reps: 1,
                    distance,
                })),
            };
        },
    ];

    const shuffled = [...patterns].sort(() => Math.random() - 0.5);
    let selected: { rounds: number; rawSets: { reps: number; distance: number }[] } | null =
        null;

    for (const build of shuffled) {
        selected = build(target);
        if (selected) break;
    }

    if (!selected) {
        const baseDist = Array.of(200, 250, 300, 150, 100).find((d) => target % d === 0) ?? 50;
        const totalReps = target / baseDist;
        const firstReps = Math.max(1, Math.ceil(totalReps * 0.6));
        const secondReps = totalReps - firstReps;

        selected = {
            rounds: 1,
            rawSets:
                secondReps > 0
                    ? [
                        { reps: firstReps, distance: baseDist },
                        { reps: secondReps, distance: baseDist },
                    ]
                    : [{ reps: firstReps, distance: baseDist }],
        };
    }

    const sets: DistanceSetItem[] = selected.rawSets.map((s) => ({
        reps: s.reps,
        distance: s.distance,
        intervalTime: (s.distance / 100) * interval,
    }));

    const totalDistance =
        selected.rounds * sets.reduce((sum, item) => sum + item.reps * item.distance, 0);

    return {
        rounds: selected.rounds,
        sets,
        mainSetYardage,
        totalDistance,
        errorMessage: false,
    };
};
