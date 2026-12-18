"""Write editable Blender scenes and their packed glTF equivalents."""
import argparse
from importlib import import_module
from pathlib import Path

from geometry import fresh, save


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("room", choices=("office", "hall", "visitor", "all"))
    p.add_argument("--out", type=Path, required=True)
    args = p.parse_args()
    for room in (("office", "hall", "visitor") if args.room == "all" else (args.room,)):
        fresh(room)
        import_module(room).build()
        save(room, args.out.resolve())


if __name__ == "__main__":
    main()

