from dataclasses import dataclass

from ai import client as ai_client
from capture import screen
from core import budget


def run_check(
    task: str, context: str, max_width: int = 1280, quality: int = 75, elapsed_seconds: float = 0.0
) -> dict:
    """Capture the screen and ask the AI whether the user is on task."""
    screenshot_b64 = screen.grab_screenshot(max_width, quality)
    return ai_client.analyze(task, screenshot_b64, context, elapsed_seconds)


def reset_session() -> None:
    """Clear running notes and cost — call at the start of a new monitoring session."""
    ai_client.reset_session()


def session_cost() -> float:
    """Total $ spent on checks since the last reset_session()."""
    return ai_client.session_cost()


@dataclass
class CheckOutcome:
    """What one check found. `on_task` is None when the check failed; `error` then says why."""

    on_task: object
    activity: str
    reminder: str
    interrupt: bool
    cost: float
    over_budget: bool
    error: str = ""


def perform_check(
    task: str, context: str, cap: float, max_width: int = 1280, quality: int = 75, elapsed_seconds: float = 0.0
) -> CheckOutcome:
    """One check plus the spending-limit decision, for the window's monitor loop.

    The session cost and whether it reached `cap` are worked out after a failed check too: a reply that couldn't be
    parsed, or was refused, was still paid for (ai/client.py counts usage before reading the reply), so a model that keeps
    failing must still hit the limit. DailyLimitReached (legacy managed edition) goes to the caller."""
    try:
        result = run_check(task, context, max_width, quality, elapsed_seconds)
    except ai_client.DailyLimitReached:
        raise
    except Exception as exc:
        cost = session_cost()
        return CheckOutcome(None, "error", "", False, cost, budget.exceeded(cost, cap), error=str(exc))
    cost = session_cost()
    return CheckOutcome(
        result.get("onTask", True),
        result.get("activity", "unknown"),
        result.get("reminder", "") or "",
        bool(result.get("interrupt", False)),
        cost,
        budget.exceeded(cost, cap),
    )
