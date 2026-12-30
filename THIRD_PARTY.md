# ClipMint browser processing

Mediabunny and @mediabunny/aac-encoder by Vanilagy and contributors (MPL 2.0).
Source: https://github.com/Vanilagy/mediabunny
The AAC module imports the bundled local copy of Mediabunny. The encoder includes
an FFmpeg-derived AAC WebAssembly build. See the bundled FFmpeg license files.
Transformers.js 3.8.1 (Apache 2.0), https://github.com/huggingface/transformers.js
ONNX Runtime Web (MIT), https://github.com/microsoft/onnxruntime
Whisper tiny multilingual weights (MIT), https://github.com/openai/whisper
ONNX export: https://huggingface.co/onnx-community/whisper-tiny_timestamped
Model files are split for web delivery. DM Sans, Barlow Condensed and Noto Sans
Devanagari are provided under the bundled font licenses.

The build retrieves the bundled runtime, fonts, model, sample media and notices from the original ClipMint site. Licenses are included in dist/licenses, dist/Barlow-License.txt and dist/OFL.txt.
