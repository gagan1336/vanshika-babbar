# Compose-asset pipeline (offline, one-time)

Python/OpenCV scripts that produced `public/images/atelier-tryon/compose/*` from
`model-1..5.png`. Run order: s1_align → s3_ws → s4_build → s5_build → s6_build
(plus crop/manifest step). Only needed if the source photographs change;
the shipped PNGs are already generated. Scripts read from /home/claude/work paths
and need numpy, opencv-python, pillow.
