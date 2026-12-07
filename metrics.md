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
| 2026-12-07 | 10f2f8db | TOR-T01 | opus-5-5 | 4.51 | 3 | 71 | 124 | 175 | 65 | 15 | 12/1/2 | 0 |

4 chats, $20.52. Wall time 1.3 h: model 0.8 h, tools 0.1 h, user 0.4 h; breaks over 60 min left out: 0.0 h. 1 tickets: median 62 wall minutes, average $16.20 a ticket.
<!-- usage:end -->
