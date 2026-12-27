import json
import os


def write(path: str, status: str, task: str = "", activity: str = "", cost: float = 0.0) -> None:
    """Write the current session status for the menu bar app to poll."""
    directory = os.path.dirname(path)
    if directory:
        os.makedirs(directory, exist_ok=True)
    # Other processes (the menu bar app, the bridge) read this file every few seconds: swap a finished
    # file in so they never see a half-written one.
    tmp = f"{path}.tmp"
    with open(tmp, "w") as f:
        json.dump({"status": status, "task": task, "activity": activity, "cost": cost}, f)
    os.replace(tmp, path)
