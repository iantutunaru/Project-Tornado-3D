# The map research's runs (TOR-T17)

How `docs/research/map-rules.md`'s OpenStreetMap numbers were made, so they can be made again. The extracts are
Geofabrik's state files of 2026-12-09 (`wisconsin`, `kentucky`, `new-mexico`, `oregon` `.osm.pbf`); they and every
output stay out of git. Run from a scratch folder, with `<R>` this folder:

| Place | Read | Measure |
|---|---|---|
| Elmwood, WI | `python -I <R>/osm_read.py wisconsin.osm.pbf Elmwood 44.7811 -92.146 5000 elmwood.json` | `python -I <R>/osm_measure.py elmwood.json 700 "" elmwood_` |
| Kelly, KY | `python -I <R>/osm_read.py kentucky.osm.pbf Kelly 36.9748 -87.4775 5000 kelly.json` | `python -I <R>/osm_measure.py kelly.json 600 "" kelly_` |
| Roswell, NM | `python -I <R>/osm_read.py new-mexico.osm.pbf Roswell 33.3943 -104.523 3000 roswell.json` | `python -I <R>/osm_measure.py roswell.json 800 "main street" roswell_`; `python -I <R>/street_spacing.py roswell.json 800` |
| McMinnville, OR | `python -I <R>/osm_read.py oregon.osm.pbf McMinnville 45.2103 -123.1965 3000 mcminnville.json` (measured with `half` set to 2800) | `python -I <R>/osm_measure.py mcminnville.json 800 "3rd street" mcm_`; `python -I <R>/street_spacing.py mcminnville.json 800` |

- The places, square sizes and the towns' core radius and street names are those in the place files and chat 2's
  outputs. The farms' core radius (700 m Elmwood, 600 m Kelly) was not recorded in chat 1: it is the radius that
  gives chat 1's 183.4 and 204.0 km with chat 1's script (TOR-T17's read of the diff).
- `frontage.py`'s block-by-block runs (map-rules.md, "The main street, block by block") used `"3rd street" x 90 12`
  for McMinnville and `"main street" y 124 25` for Roswell; their from and to were not recorded. `"3rd street"`
  also picks Northwest 23rd Street, which lies outside the bins used.
- `python -I <R>/self_check.py` checks the measures on made-up towns before a run.
