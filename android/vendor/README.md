# @breezystack/lamejs 1.2.7

MP3 encoding uses @breezystack/lamejs 1.2.7. LGPL-3.0.
LAME Project https://lame.sourceforge.io/
https://github.com/shijinyu/lamejs/tree/1fb0ef5fa177413107e2e107d054a9b994e3f79c
https://registry.npmjs.org/@breezystack/lamejs/-/lamejs-1.2.7.tgz
The unmodified dist/lamejs.iife.js is a separate file in this package at assets/lamejs.js.
The supplied source includes src/js, the original LICENSE notice, build inputs and the texts
of LGPL version 3 and GPL version 3 (COPYING.LESSER and COPYING).
To rebuild the encoder in this folder install the pnpm lockfile dependencies, run pnpm build,
and use dist/lamejs.iife.js as the independent script. To substitute a compatible version,
replace assets/lamejs.js in a local copy of the Android archive, zipalign, and sign that copy
with your own key. Use a separate test device or profile. Changing Android signing identities
prevents installing that copy over an existing app. Keep your personal data and backups intact.
Modifying this library and reverse engineering to debug those changes are permitted.
The app's custom license does not apply to the encoder or its source.
No recordings or example songs from the encoder repository are distributed.

The corresponding source archive is also included here as [lame-source.zip](lame-source.zip).
