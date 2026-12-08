# Scratch race probe for TOR-T05's question round: Monte Carlo of the race on the bite batch's win rates.
# Not the module: a quick measure so the round decides on numbers. Usage: python race_probe.py <bite json files...>
import json, random, sys, itertools

files = [a for a in sys.argv[1:] if a.endswith('.json')]
cells = [c for f in files for c in json.load(open(f))['cells']]
LAST = max(c['level'] for c in cells)

RATE = {(c['level'], c['skill'], c['upgrades']): c['wins'] / c['runs'] for c in cells}

def rate(level, skill, ups='expected'):
    return RATE[(min(level, LAST), skill, ups)]

def pace_rate(level, pace):
    # pace: ('skill', ups) or ('blend', a, b, t, ups): rate = a + t*(b-a); or ('flat', p)
    if pace[0] == 'flat':
        return pace[1]
    if pace[0] == 'blend':
        _, a, b, t, ups = pace
        return rate(level, a, ups) + t * (rate(level, b, ups) - rate(level, a, ups))
    return rate(level, pace[0], pace[1])

def race(player_skill, start, rule, pace, rng, wins_to=5, cap=60):
    p_level, p_wins = start, 0
    r_levels = [start] * 4
    r_wins = [0] * 4
    fixed = None
    if rule == 'c':
        fixed = sum(pace_rate(start + i, pace) for i in range(5)) / 5
    finished = 0
    while finished < cap:
        finished += 1
        won = rng.random() < rate(p_level, player_skill)
        if won:
            p_wins += 1
        for i in range(4):
            if rule == 'a':
                ch = pace_rate(p_level, pace)
            elif rule == 'b':
                ch = pace_rate(r_levels[i], pace)
            else:
                ch = fixed
            if rng.random() < ch:
                r_wins[i] += 1
                r_levels[i] += 1
        if won:
            p_level += 1
        if p_wins >= wins_to or max(r_wins) >= wins_to:
            break
    place = 1 + sum(1 for w in r_wins if w > p_wins)  # ties: the player ahead
    return place, finished

def run(player_skill, start, rule, pace, n=20000, seed=1):
    rng = random.Random(seed)
    places = [0] * 6
    fin = 0
    for _ in range(n):
        pl, f = race(player_skill, start, rule, pace, rng)
        places[pl] += 1
        fin += f
    return [places[i] / n for i in range(1, 6)], fin / n

PACES = {
    'mid': ('mid', 'expected'),
    'high': ('high', 'expected'),
    'low': ('low', 'expected'),
    'low-noups': ('low', 'none'),
    'mid-noups': ('mid', 'none'),
    'low~mid.5': ('blend', 'low', 'mid', 0.5, 'expected'),
}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.endswith('.json')]
    paces = want or list(PACES)
    print('rates (expected) per level low/mid/high:', [(L, rate(L, 'low'), rate(L, 'mid'), rate(L, 'high')) for L in range(1, LAST + 1)])
    for start in (2, 5, 8):
        for pace in paces:
            for rule in ('a', 'b', 'c'):
                row = []
                for sk in ('low', 'mid', 'high'):
                    pl, fin = run(sk, start, rule, PACES[pace])
                    row.append(f"{sk}: 1st {pl[0]*100:4.1f}% 2nd {pl[1]*100:4.1f} 3rd {pl[2]*100:4.1f} 5th {pl[4]*100:4.1f} lv {fin:4.1f}")
                print(f"start {start} pace {pace:10s} rule {rule} | " + ' | '.join(row))
