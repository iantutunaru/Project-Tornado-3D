"""TOR-T29 chat 2: lays a tall take (the kit's page_video.mjs, or tab_video.mjs since chat 2b) into the wide frame (frame.png from frame_shot.mjs): the
take scaled to 608 x 1080 in the frame's slot at x 656, its own sound kept, one unbroken take, no cut (TOR-T29-Q9).
    python art/sheets/TOR-T29/page_cut.py <frame.png> <take.mp4> <out.mp4> [--start s] [--end s]
--start and --end trim the take's head (the load before play) and tail; the default keeps it whole.
"""
import argparse
import subprocess

a = argparse.ArgumentParser()
a.add_argument("frame")
a.add_argument("take")
a.add_argument("out")
a.add_argument("--start", type=float, default=0.0)
a.add_argument("--end", type=float, default=0.0)
o = a.parse_args()
trim = ["-ss", str(o.start)] + (["-to", str(o.end)] if o.end else [])
cmd = ["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", "60", "-i", o.frame, *trim, "-i", o.take,
       "-filter_complex", "[1:v]scale=608:1080:flags=lanczos,setsar=1[g];[0:v][g]overlay=656:0:shortest=1,format=yuv420p[v]",
       "-map", "[v]", "-map", "1:a?", "-r", "60", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-c:a", "aac", "-b:a", "192k",
       "-movflags", "+faststart", o.out]
r = subprocess.run(cmd, timeout=300)
raise SystemExit(r.returncode)
