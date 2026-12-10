"""Build the live vidigi animation embedded on the Python packages page.

The site is rendered in CI without Python, so this runs once, by hand, and
its output (../assets/vidigi-ex1.html) is committed.

    python -m venv .venv
    .venv/Scripts/python -m pip install vidigi simpy sim-tools
    .venv/Scripts/python make_vidigi_demo.py

The model is vidigi's example 1 (ex_1_model.py, copied unchanged), and the
animation arguments are the ones that example's notebook uses, apart from
the size settings, which make the figure fill the page's frame.
"""

from pathlib import Path

from vidigi.utils import EventPosition, create_event_position_df

from ex_1_model import Trial, g

HERE = Path(__file__).parent
OUT = HERE.parent / "assets" / "vidigi-ex1.html"

# The notebook animates run 1; runs are numbered from 0, so two are needed
g.number_of_runs = 2

my_trial = Trial()
my_trial.run_trial()

event_position_df = create_event_position_df(
    [
        EventPosition(event="arrival", x=25, y=400, label="Arrival"),
        EventPosition(
            event="treatment_wait_begins", x=205, y=275, label="Waiting for Treatment"
        ),
        EventPosition(
            event="treatment_cubicle_start",
            x=205,
            y=175,
            resource="n_cubicles",
            label="Being Treated",
        ),
        EventPosition(event="depart", x=270, y=70, label="Exit"),
    ]
)

fig = my_trial.trial_logger.animate_activity_log(
    run_number=1,
    event_position_df=event_position_df,
    scenario=g(),
    debug_mode=False,
    setup_mode=False,
    every_x_time_units=1,
    include_play_button=True,
    resource_icon_size=15,
    text_size=20,
    entity_icon_size=13,
    gap_between_entities=6,
    gap_between_queue_rows=25,
    gap_between_resource_rows=25,
    plotly_height=600,
    frame_duration=200,
    plotly_width=1000,
    override_x_max=300,
    override_y_max=500,
    limit_duration=240,
    wrap_queues_at=25,
    step_snapshot_max=125,
    time_display_units="dhm",
    display_stage_labels=False,
    # A local copy, rather than the notebook's link to GitHub
    add_background_image=str(HERE / "vidigi-ex1-background.png"),
)

# Fill the iframe instead of a fixed 1000 x 600 canvas
fig.update_layout(width=None, height=None, autosize=True, margin=dict(l=10, r=10, t=10, b=10))

fig.write_html(
    OUT,
    include_plotlyjs="cdn",
    full_html=True,
    default_width="100%",
    default_height="100%",
    config={"displayModeBar": False, "responsive": True},
)

print(f"Wrote {OUT} ({OUT.stat().st_size / 1e6:.2f} MB)")
