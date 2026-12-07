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
| 2026-12-07 | 771e766f | TOR-T02 | opus-5-5 | 5.64 | 4 | 74 | 144 | 226 | 90 | 30 | 17/1/13 | 0 |

5 chats, $26.60. Wall time 1.8 h: model 1.1 h, tools 0.1 h, user 0.6 h; breaks over 60 min left out: 0.0 h. 2 tickets: median 46 wall minutes, average $11.14 a ticket.
<!-- usage:end -->
