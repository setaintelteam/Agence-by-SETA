# Agence Six-Platform Acceptance Matrix 001

**Version:** 1.0.0  
**Status:** Requirements baseline (L1–L2)  
**Platforms:** iOS, iPadOS, macOS, Windows, Linux, Android.

## Product capability matrix
Legend: Required means acceptance requirement, not proof of implementation. TBD requires platform-specific design or toolchain evidence.

| Capability | iOS | iPadOS | macOS | Windows | Linux | Android |
|---|---|---|---|---|---|---|
| Sign-in/session lifecycle | Required | Required | Required | Required | Required | Required |
| Home/workspace read view | Required | Required | Required | Required | Required | Required |
| Assistant conversation shell | Required | Required | Required | Required | Required | Required |
| Task list and detail | Required | Required | Required | Required | Required | Required |
| Console and ATLAS navigation | Required | Required | Required | Required | Required | Required |
| Book-OS reader/search | Required | Required | Required | Required | Required | Required |
| Offline read cache | Required | Required | Required | Required | Required | Required |
| Secure credential storage | Keychain | Keychain | Keychain | Credential Manager/DPAPI | Secret Service or documented fallback | Android Keystore |
| Push notifications | APNs | APNs | APNs where supported | Windows notification platform | Desktop environment support TBD | FCM or platform-supported alternative |
| File import/export | Files providers | Files providers | Open/save panels | File picker | Desktop portal/native picker | Storage Access Framework |
| Deep links | Universal Links | Universal Links | Universal Links | App URI/protocol | Desktop URI handler | App Links/intents |
| Accessibility | VoiceOver | VoiceOver | VoiceOver | Narrator/UI Automation | AT-SPI | TalkBack |
| Touch | Required | Required | Optional | Optional | Optional | Required |
| Keyboard/pointer | External support | Full support | Full support | Full support | Full support | External support |
| Text scaling/reduced motion | Required | Required | Required | Required | Required | Required |
| Signed release artifacts | Required | Required | Required | Required | Required | Required |

## Cross-platform acceptance checks
- Same user-visible domain concepts and server authorization behavior on all platforms.
- Responsive layouts adapt to phone, tablet and desktop without hiding critical status.
- Loading, empty, stale, offline, retry, error and permission-denied states are testable.
- Keyboard focus order, screen-reader names/roles, text scaling and reduced-motion settings are verified.
- Secrets reside only in OS-protected storage; no privileged keys embedded in app packages.
- File imports, deep links and notifications are treated as untrusted input.
- Cache namespaces are isolated by account and cleared according to the logout policy.
- Release artifacts are signed, checksummed and traceable to source commit and build workflow.

## Evidence required per platform
Record device/OS version, architecture, build toolchain, app version, source commit, workflow URL, test result, accessibility result, signing identity class (never private key material), package checksum and known limitations. A row remains Not tested until that evidence exists.

## Store distribution boundary
Store listing metadata, screenshots, privacy declarations, age ratings, export/compliance answers and review submissions require authorized human review. CI may prepare and validate candidate artifacts; it must not publish or submit a production release without an explicit approval gate.
