"""Indtaler Ophelias replikker med Piper og gemmer dem som mp3 i assets/tale/.

Stemmen er Pipers danske "nst_talesyntese medium" (CC0), hentet fra
https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-da-nst_talesyntese-medium.tar.gz

Kør fra mappen sosterstjerner, med piper-tts installeret og ffmpeg på stien:
    python3 tools/lav-tale.py /sti/til/da-nst_talesyntese-medium.onnx

Sætninger, der allerede er indtalt, springes over. Filer, ingen sætning bruger mere, slettes.
"""
import hashlib, io, json, os, subprocess, sys, wave
from piper import PiperVoice, SynthesisConfig

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets", "tale")

def main(model):
    texts = json.loads(subprocess.check_output(["node", os.path.join(HERE, "saetninger.js")]))
    os.makedirs(OUT, exist_ok=True)
    voice = PiperVoice.load(model)
    config = SynthesisConfig(length_scale=1.08, noise_scale=0.6, noise_w_scale=0.7)
    index = {}
    for i, text in enumerate(texts):
        name = hashlib.sha1(text.encode("utf-8")).hexdigest()[:12] + ".mp3"
        index[text] = name
        target = os.path.join(OUT, name)
        if os.path.exists(target):
            continue
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            voice.synthesize_wav(text, w, syn_config=config)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "wav", "-i", "pipe:0",
                        "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                        "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-q:a", "7", target],
                       input=buf.getvalue(), check=True)
        if i % 100 == 0:
            print(f"{i}/{len(texts)} {text}", flush=True)
    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f != "stille.mp3" and f not in index.values():
            os.remove(os.path.join(OUT, f))
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as fh:
        json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(index)} sætninger i {OUT}")

if __name__ == "__main__":
    main(sys.argv[1])
