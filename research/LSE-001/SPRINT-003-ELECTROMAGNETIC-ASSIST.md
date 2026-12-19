# SETA LSE-001 — Sprint 003: Electromagnetic Assist Simulation

**Status:** Initial reference implementation candidate; simulation-only.  
**Maturity target:** L3 source implementation, pending exact-head test evidence.

## Objective

Create a deterministic, unit-explicit reference model for a battery-fed electric motor assisting a vehicle drivetrain. Inputs are synthetic until independently measured vehicle and component data are available.

## Scope

- Requested motor torque and angular velocity.
- DC bus voltage and current limits.
- Motor efficiency and torque limits.
- Battery usable energy and state-of-charge accounting.
- Auxiliary electrical load.
- First-order lumped motor thermal response.
- Deterministic output records suitable for tests and future replay.

Out of scope: vehicle installation, high-voltage wiring, battery-pack construction, motor selection, transmission modification, ECU/brake/steering integration, regenerative-braking control, traction control, and claims of vehicle performance.

## Reference equations

For positive motor angular velocity:

\[
P_{mech,requested}=T_{requested}\omega
\]

\[
P_{electrical,requested}=P_{mech,requested}/\eta
\]

\[
I_{requested}=P_{electrical,requested}/V_{bus}
\]

The motor current is bounded by the configured current limit and the remaining battery energy budget after auxiliary load. Then:

\[
P_{electrical,motor}=V_{bus}I_{motor}
\]

\[
P_{mech,actual}=\min(P_{mech,requested},\eta P_{electrical,motor})
\]

\[
T_{actual}=P_{mech,actual}/\omega
\]

\[
P_{loss}=P_{electrical,motor}-P_{mech,actual}
\]

Battery energy consumed over a timestep is:

\[
\Delta E_{Wh}=(P_{electrical,motor}+P_{aux})\Delta t/3600
\]

\[
SOC_{next}=SOC_{current}-\Delta E_{Wh}/E_{capacity,Wh}
\]

The lumped thermal model assumes constant loss power and ambient temperature over one timestep:

\[
T_{next}=T_a+(T_0-T_a)e^{-\Delta t/(R_{th}C_{th})}
+P_{loss}R_{th}(1-e^{-\Delta t/(R_{th}C_{th})})
\]

This is a first-order approximation, not a validated motor thermal model.

## Units and conventions

- Voltage: V
- Current: A
- Power: W
- Torque: N·m
- Angular velocity: rad/s
- Energy capacity and consumption: Wh
- Time: s
- Temperature: °C (temperature differences are equivalent in K)
- Thermal resistance: K/W
- Thermal capacitance: J/K
- Efficiency and state of charge: dimensionless fractions

The v1 model requires angular velocity greater than zero. Stall/zero-speed torque requires a separate motor-current/torque-constant model and is deliberately not approximated here.

## Input contract

All numeric inputs must be finite. Positive-only inputs: bus voltage, requested angular velocity, current limit, torque limit, battery capacity, duration, thermal resistance and thermal capacitance. Efficiency must be in (0, 1]. Requested torque and auxiliary power must be non-negative. State of charge must be in [0, 1].

## Safety and scientific boundaries

- This is a software reference model, not a component recommendation or vehicle conversion instruction.
- Synthetic values are not measurements or specifications for either Cherokee.
- No physical high-voltage work is authorized or described.
- The model does not prove that a particular motor, battery, controller, or drivetrain is compatible.
- Simulation output is not bench evidence or road-test evidence.
- No energy is created: motor output is bounded by electrical input and efficiency; battery energy decreases by motor plus auxiliary consumption.

## Test contracts

1. Invalid, missing, non-finite, or out-of-range inputs fail closed.
2. Motor output never exceeds requested mechanical power.
3. Motor output never exceeds electrical input multiplied by efficiency.
4. Motor current never exceeds its configured limit.
5. Battery energy use includes motor and auxiliary loads.
6. State of charge never becomes negative; energy exhaustion limits motor current.
7. Thermal response is finite and deterministic for valid inputs.
8. Identical input objects produce identical output values.
9. Units and field names are explicit; no silent unit conversion.
10. No claim of physical validation is emitted by the runtime.

## Next work

- Add an independently implemented analytical reference calculation.
- Add parameter provenance and versioned synthetic scenario fixtures.
- Couple the motor model to vehicle road-load and drivetrain models.
- Add battery voltage sag, internal resistance, temperature-dependent limits, and regen only after separately specified contracts.
- Obtain measured vehicle baselines before using the model to compare XJ-001 and XJ-002.
