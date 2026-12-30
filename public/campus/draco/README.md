# Draco JavaScript decoder

The unmodified glTF decoder bundled with the project's installed Three.js r180 is served locally for the City to Silicon scene. Draco is licensed under Apache 2.0; see LICENSE. The source is https://github.com/google/draco.

The production CSP does not permit WebAssembly compilation. The loader intentionally uses the JavaScript decoder in two workers, rather than enabling unsafe evaluation or weakening the existing CSP.
