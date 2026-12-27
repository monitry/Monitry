"""Finding the user's Anthropic API key.

The app's Set Key button saves it in the macOS Keychain (service ``onitry``, account ``anthropic_api_key``). The
terminal tools (``cli.py``, ``room_cli.py``) use the same lookup, so a key saved once works everywhere, and the
``ANTHROPIC_API_KEY`` environment variable still works when nothing is saved. Same priority as the window: Keychain first.
"""
import os

KEYCHAIN_SERVICE = "onitry"
KEYCHAIN_USER = "anthropic_api_key"


def stored_key() -> str:
    """The key saved in the Keychain, or "" if there is none or the Keychain can't be read."""
    try:
        import keyring

        return (keyring.get_password(KEYCHAIN_SERVICE, KEYCHAIN_USER) or "").strip()
    except Exception:
        return ""


def resolve() -> str:
    """The Keychain key if there is one, else ``ANTHROPIC_API_KEY``, else ""."""
    return stored_key() or os.environ.get("ANTHROPIC_API_KEY", "").strip()


NO_KEY_HELP = (
    "Error: no Anthropic API key found.\n"
    "Save one with the Full Focus app's Set Key button (it goes in the macOS Keychain),\n"
    "or export it for this terminal: export ANTHROPIC_API_KEY=your_key_here"
)
