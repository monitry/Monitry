"""ClassWatch's code. It uses Onitry's shared modules (config, core, ai), which live in ../../onitry: importing this
package puts that folder on sys.path, so `import config` works after `import room`."""
import os
import sys

_ONITRY = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "onitry")
if _ONITRY not in sys.path:
    sys.path.insert(0, _ONITRY)
