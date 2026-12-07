# Metrics

Cost and time per chat and ticket, written by `python "<setup>/tools/usage.py" table --write` at each ticket's
close (rule 6 of `docs/tickets/README.md`). The file may be public: it holds ticket ids, never chat titles or
prompts. A chat whose title and first prompt name no ticket gets a label in the block below, one line each: the
start of its chat id, then the label (`f30433d3 setup`).

<!-- usage:labels
prefix: TOR
9953b0d1 setup
-->

<!-- usage:start -->

| date | chat | ticket | model | $ | turns | calls | avg ctx k | max ctx k | out k | wall min | model/tools/user min | break min |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-07 | 9953b0d1 | setup | fable-5-2 | 4.31 | 5 | 35 | 133 | 171 | 35 | 15 | 6/0/9 | 0 |
| 2026-12-07 | 354a2eff | TOR-T01 | opus-5-5 | 1.31 | 1 | 15 | 113 | 131 | 17 | 3 | 3/0/0 | 0 |
| 2026-12-07 | 172ad1aa | TOR-T01 | haiku-5-5, opus-5-5 | 10.39 | 4 | 159 | 155 | 297 | 140 | 43 | 27/4/12 | 0 |
| 2026-12-07 | 10f2f8db | TOR-T01 | opus-5-5 | 4.95 | 3 | 80 | 130 | 181 | 69 | 16 | 13/1/2 | 0 |
| 2026-12-07 | 771e766f | TOR-T02 | opus-5-5 | 6.05 | 4 | 80 | 150 | 231 | 94 | 31 | 18/1/13 | 0 |
| 2026-12-07 | 4aebf845 | TOR-T04 | opus-5-5 | 5.51 | 3 | 58 | 184 | 253 | 92 | 28 | 17/3/8 | 0 |
| 2026-12-07 | e227a205 | TOR-T04 | opus-5-5 | 7.66 | 3 | 105 | 184 | 271 | 101 | 31 | 19/10/2 | 0 |
| 2026-12-07 | 92c5dad0 | TOR-T04 | opus-5-5 | 8.13 | 1 | 119 | 196 | 279 | 84 | 23 | 18/6/0 | 0 |
| 2026-12-07 | 872a6000 | TOR-T04 | opus-5-5 | 11.34 | 2 | 196 | 146 | 258 | 141 | 37 | 32/1/4 | 0 |
| 2026-12-07 | ebb542b9 | TOR-T04 | opus-5-5 | 12.71 | 6 | 202 | 143 | 256 | 165 | 55 | 35/2/18 | 73 |
| 2026-12-07 | fd9f3293 | TOR-T04 | opus-5-5 | 11.43 | 4 | 181 | 141 | 255 | 154 | 57 | 34/2/21 | 0 |
| 2026-12-07 | 00b10fab | TOR-T06 | haiku-5-5, opus-5-5 | 10.65 | 4 | 185 | 119 | 258 | 144 | 30 | 19/1/10 | 0 |
| 2026-12-07 | 706cfdb9 | TOR-T07 | haiku-5-5, opus-5-5 | 10.01 | 7 | 174 | 146 | 265 | 129 | 152 | 139/2/11 | 0 |
| 2026-12-07 | 935544e0 | TOR-T07 | opus-5-5 | 10.95 | 5 | 167 | 162 | 268 | 147 | 63 | 35/3/26 | 0 |
| 2026-12-07 | 4b519bd9 | TOR-T07 | opus-5-5 | 13.03 | 4 | 218 | 150 | 281 | 155 | 59 | 31/2/26 | 0 |
| 2026-12-07 | 908ac14b | TOR-T08 | haiku-5-5, opus-5-5 | 11.03 | 2 | 207 | 118 | 252 | 141 | 23 | 21/1/1 | 0 |
| 2026-12-07 | 4390689c | TOR-T09 | opus-5-5 | 12.62 | 7 | 212 | 131 | 278 | 181 | 66 | 37/5/24 | 0 |

17 chats, $152.07. Wall time 12.2 h: model 8.4 h, tools 0.7 h, user 3.1 h; breaks over 60 min left out: 1.2 h. 7 tickets: median 63 wall minutes, average $21.11 a ticket.
<!-- usage:end -->
