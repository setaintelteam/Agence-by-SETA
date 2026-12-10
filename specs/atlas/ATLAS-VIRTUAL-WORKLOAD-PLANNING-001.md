# ATLAS Virtual Workload Planning 001

Version: 1.0.0  
Execution mode: simulation only.

The planner accepts a workload identifier, supported device class, target frame rate up to 120 FPS, quality profile, and an explicit false physical-GPU claim. It returns deterministic virtual compute and memory units using a simple profile multiplier.

These units are planning abstractions, not FLOPS, GPU cores, memory bytes, benchmark scores, reserved device capacity, or proof of execution. No hardware APIs are called.
