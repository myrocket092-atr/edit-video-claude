"""
Transkrip rakaman → src/captions.json (timestamp setiap perkataan).

Guna:
    python scripts/transcribe.py public/footage/rakaman.mp4
    python scripts/transcribe.py public/footage/rakaman.mp4 --model large-v3 --lang ms

Model: "small" (laju), "medium", "large-v3" (paling tepat, lebih lambat).
"""

import argparse
import json
from pathlib import Path

from faster_whisper import WhisperModel

OUT = Path(__file__).resolve().parent.parent / "src" / "captions.json"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video", help="Fail video/audio")
    ap.add_argument("--model", default="medium")
    ap.add_argument("--lang", default="ms", help="Kod bahasa, cth. ms, en, id")
    ap.add_argument("--out", default=str(OUT))
    args = ap.parse_args()

    model = WhisperModel(args.model, device="auto", compute_type="auto")
    segments, info = model.transcribe(
        args.video,
        language=args.lang,
        word_timestamps=True,
        vad_filter=True,
    )

    words = []
    for seg in segments:
        for w in seg.words or []:
            text = w.word.strip()
            if text:
                words.append({"text": text, "start": round(w.start, 2), "end": round(w.end, 2)})
        print(f"[{seg.start:6.2f} → {seg.end:6.2f}] {seg.text.strip()}")

    Path(args.out).write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\n✓ {len(words)} perkataan → {args.out}  (durasi audio {info.duration:.1f}s)")


if __name__ == "__main__":
    main()
