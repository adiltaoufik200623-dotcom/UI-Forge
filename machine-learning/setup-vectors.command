#!/bin/bash
set -eu
umask 077
cd "$(dirname "$0")"
dest="$HOME/.local/share/ui-forge/vectors"
mkdir -p "$dest"
python_bin="${FORGE_VECTOR_PYTHON:-python3.12}"
if [ ! -x "$dest/env312/bin/python" ]; then
  "$python_bin" -c 'import sys;sys.exit(sys.version_info[:2] != (3,12))' || { echo "Python 3.12 requis pour MiniLM."; exit 1; }
  "$python_bin" -m venv "$dest/env312"
fi
"$dest/env312/bin/python" -m pip install --only-binary=:all: -r requirements-vectors.txt
"$dest/env312/bin/python" -m pip check
cd "$dest"
fetch_verified() {
  local name=$1 path=$2 digest=$3
  if [ -f "$name" ] && [ "$(LC_ALL=C shasum -a 256 "$name" | cut -d ' ' -f1)" = "$digest" ]; then return; fi
  curl --proto '=https' --proto-redir '=https' --retry 2 -fsSL "https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/resolve/main/$path" -o "$name.partial"
  echo "$digest  $name.partial" | LC_ALL=C shasum -a 256 -c -
  mv "$name.partial" "$name"
}
fetch_verified model.onnx onnx/model_quantized.onnx 66fc00f5f29afcaff34092e1bdd20008ca3918265a82fb9695a551e510cc4ebc
fetch_verified tokenizer.json tokenizer.json b60b6b43406a48bf3638526314f3d232d97058bc93472ff2de930d43686fa441
if [ ! -s token ]; then env312/bin/python -c 'import secrets; print(secrets.token_hex(32))' > token; fi
echo "Modèle local de Studio vérifié."
