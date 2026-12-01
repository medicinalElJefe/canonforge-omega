# Shared Structural–Dynamic Relativity integration

This candidate pins the exact OMEGAv6 source at commit `dcd3bfc7966c18827f7a53a06cba93d30684f090`, path `src/system/structuralDynamicRelativity.mjs`, SHA-256 `a930c3f4484e99b8e9c983931e2ba0264d585d0e6028fe03672b72209905f928`. The Python intrinsic engine calls the same JavaScript module through a fixed, bounded local Node.js 22+ bridge; it does not implement a competing arithmetic model. No network access, arbitrary host command, model download, CanonGate promotion, or physical measurement is introduced.

Run `cd canonforge-omega && python -m unittest discover -s tests -p test_structural_dynamic.py -v` with Node 22+ installed.

The upstream candidate must complete its own acceptance before release promotion. This does not restore the historical render GUI or establish GPU parity.
