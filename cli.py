import datetime
import sys
import time

import config
from ai import client as ai_client
from alerts import notifier
from core import apikey, budget, idle
from core import context as context_log
from core import settings as app_settings
from core.check import perform_check
from core.interval import AdaptiveInterval

IDLE_THRESHOLD_SECONDS = 300  # skip checks (and their API cost) after 5 min with no mouse/keyboard input


def check_api_key():
    """Use the key saved by the app (Keychain) or ANTHROPIC_API_KEY; stop with help if there is neither."""
    key = apikey.resolve()
    if not key:
        print(apikey.NO_KEY_HELP)
        sys.exit(1)
    config.ANTHROPIC_API_KEY = key


def run(task: str):
    print("\nFull Focus started.")
    print(f"Task: {task}")

    context_log.init_log(config.CONTEXT_FILE, task)
    interval = AdaptiveInterval(min_interval=config.CHECK_INTERVAL)
    print(f"Checking every {interval.min_interval:.0f}-{interval.max_interval:.0f} s (it slows down while you stay on task). Press Ctrl+C to stop.\n")
    was_idle = False
    cap = budget.cap_from_settings(app_settings.load(config.SETTINGS_FILE))  # the same limit as the window's settings
    if cap is not None:
        print(f"Stops by itself at an estimated ${cap:.2f} of API use (change it in the app's settings).\n")

    try:
        while True:
            # Idle — skip the check (and its API cost) while away from keyboard/mouse
            if idle.get_idle_seconds() >= IDLE_THRESHOLD_SECONDS:
                if not was_idle:
                    print(f"Away from keyboard — pausing checks (idle {IDLE_THRESHOLD_SECONDS // 60}m+)")
                    was_idle = True
                time.sleep(5.0)
                continue
            if was_idle:
                print("Welcome back — resuming checks.")
                was_idle = False

            t0 = time.time()
            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] Capturing...")
            # The same check-and-limit decision as the window (core/check.perform_check): a failed check comes back as an
            # outcome with on_task None, and its cost still counts toward the limit.
            try:
                outcome = perform_check(task, context_log.read_tail(config.CONTEXT_FILE), cap)
            except ai_client.DailyLimitReached as e:  # legacy managed edition only
                print(f"\nStopped: {e}")
                return
            try:
                if outcome.on_task is None:
                    print(f"  Error during check: {outcome.error}")
                elif outcome.on_task:
                    print(f"  ON TASK: {outcome.activity}")
                    context_log.append(config.CONTEXT_FILE, outcome.activity)
                else:
                    print(f"  OFF TASK: {outcome.activity}")
                    print(f"  Reminder: {outcome.reminder}")
                    notifier.alert_off_task(task, outcome.reminder, outcome.interrupt)
                    context_log.append(config.CONTEXT_FILE, f"[OFF-TASK] {outcome.activity}")
                    interval.snap_down()
            except Exception as e:  # a notification or log write failing shouldn't end the session
                print(f"  Error after the check: {e}")

            if outcome.over_budget:
                print(f"\nStopped: this session reached its ${cap:.2f} spending limit (estimated ${outcome.cost:.2f}).")
                return

            elapsed = time.time() - t0
            sleep_seconds, _ = interval.sample_wait(elapsed)
            time.sleep(sleep_seconds)
            interval.step_up()

    except KeyboardInterrupt:
        print("\nFull Focus stopped.")


if __name__ == "__main__":
    check_api_key()

    if len(sys.argv) > 1:
        task = " ".join(sys.argv[1:])
    else:
        task = input("What task do you want to work on? ").strip()
        if not task:
            print("No task specified. Exiting.")
            sys.exit(1)

    run(task)
