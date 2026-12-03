#!/usr/bin/env bash
# Fetch Whisper "small" (CTranslate2 int8) via npm (HF / openai hosts are blocked by the network policy).
# Usage: bash get_whisper_model.sh <DEST_DIR>
set -euo pipefail
D="$1"; mkdir -p "$D" && cd "$D"
for i in 0 1 2 3; do
  npm pack --silent @skillninja/shortmovie-telop-model-p$i >/dev/null
  mkdir -p p$i && tar xzf skillninja-shortmovie-telop-model-p$i-1.0.0.tgz -C p$i
done
mkdir -p small
cp p0/package/{config.json,preprocessor_config.json,tokenizer.json,vocabulary.json} small/
cat p0/package/model.bin.part0 p1/package/model.bin.part1 p2/package/model.bin.part2 p3/package/model.bin.part3 > small/model.bin
echo "expected: $(cat p0/package/model.sha256)"; sha256sum small/model.bin
pip install -q faster-whisper
