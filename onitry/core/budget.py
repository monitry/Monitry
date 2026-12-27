"""A spending limit for one monitoring session: a safety net for the user's own API bill.

Onitry runs on the user's own Anthropic key, so a session left running (or a bug) could quietly cost real money. The window
keeps its own running estimate (`ai.client.session_cost`, from the token counts Anthropic returns) and stops monitoring when it
reaches the limit. The limit lives in settings.json under ``session_cost_cap`` (dollars; 0 means no limit).
"""
import math

KEY = "session_cost_cap"
DEFAULT_CAP = 3.0  # dollars. A calm hour is about $0.09 and a very distracted one about $0.20, so this is a day of heavy use


def cap_from_settings(settings: dict) -> float | None:
    """The limit in dollars, or None for no limit. Anything unreadable falls back to the default (never to "no limit")."""
    raw = settings.get(KEY, DEFAULT_CAP)
    try:
        value = float(raw)
    except (TypeError, ValueError):
        return DEFAULT_CAP
    if math.isnan(value) or math.isinf(value) or value < 0:  # Infinity in a hand-edited file would mean no limit at all
        return DEFAULT_CAP
    return value if value > 0 else None


def parse(text: str) -> float:
    """What the user typed in the settings box -> dollars to store (0 = no limit). Raises ValueError with a message to show."""
    cleaned = (text or "").strip().lower().replace("$", "").replace(",", "")
    if cleaned in ("", "0", "off", "none", "never", "no limit"):
        return 0.0
    try:
        value = float(cleaned)
    except ValueError:
        raise ValueError("Enter an amount like 3 (or 0 for no limit).") from None
    if math.isnan(value) or math.isinf(value) or value < 0:
        raise ValueError("Enter an amount like 3 (or 0 for no limit).")
    if value < 0.01:
        raise ValueError("Use at least $0.01, or 0 for no limit.")
    return round(value, 2)


def exceeded(cost: float, cap: float | None) -> bool:
    """True once the session's estimated cost has reached the limit."""
    return cap is not None and cost >= cap


def format_cap(cap: float | None) -> str:
    """For the settings box: "3.00", or "0" when there is no limit."""
    return "0" if cap is None else f"{cap:.2f}"
