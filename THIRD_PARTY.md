# Third-party software

This site bundles independently licensed programs and libraries. Each keeps its own licence: the MIT licence of the Biowasm build framework does not relicense the programs it compiled, and none of these licences applies to the site's own text and code. Keep each component's notices and licence files when copying or redistributing its files.

## Command-line programs (WebAssembly, run in the browser)

These are the real programs, compiled to WebAssembly. Each folder `assets/vendor/biowasm/NAME/VERSION/` holds the program, its licence, a `NOTICE.txt` (origin and local changes) and `SHA256SUMS`. The programs that are under the GNU General Public License have their source code, and the recipes they were built with, in [assets/vendor/licenses](assets/vendor/licenses/) (see its README.txt).

| Program | Version | Licence | Folder | Upstream source |
| --- | --- | --- | --- | --- |
| HTSlib utilities `bgzip`, `tabix` | 1.17 | MIT/Expat and modified 3-clause BSD | [htslib/1.17](assets/vendor/biowasm/htslib/1.17/) | [htslib](https://github.com/samtools/htslib/tree/1.17) |
| **GNU coreutils**: `cat comm cut date fold head join md5sum paste seq shuf sort tail tee tr uniq wc` | 8.32 | **GNU GPL 3 or later** | [coreutils/8.32](assets/vendor/biowasm/coreutils/8.32/) | [release source](https://ftp.gnu.org/gnu/coreutils/coreutils-8.32.tar.xz), [included](assets/vendor/licenses/sources/) |
| **GNU Awk** (`gawk`, also as `awk`) | 5.1.0 | **GNU GPL 3 or later** | [gawk/5.1.0](assets/vendor/biowasm/gawk/5.1.0/) | [release source](https://ftp.gnu.org/gnu/gawk/gawk-5.1.0.tar.xz), [included](assets/vendor/licenses/sources/) |
| **GNU grep** | 3.7 | **GNU GPL 3 or later** | [grep/3.7](assets/vendor/biowasm/grep/3.7/) | [release source](https://ftp.gnu.org/gnu/grep/grep-3.7.tar.xz), [included](assets/vendor/licenses/sources/) |
| **GNU grep with PCRE2**, for `grep -P` | grep 3.11, PCRE2 10.42 | grep: **GNU GPL 3 or later**; PCRE2: 3-clause BSD with the PCRE2 exemption (`PCRE2-LICENCE`) | [grep/3.11](assets/vendor/biowasm/grep/3.11/) | [grep release source](https://ftp.gnu.org/gnu/grep/grep-3.11.tar.xz), [PCRE2 release source](https://github.com/PCRE2Project/pcre2/releases/tag/pcre2-10.42); both [included](assets/vendor/licenses/sources/) |
| **GNU sed** | 4.8 | **GNU GPL 3 or later** | [sed/4.8](assets/vendor/biowasm/sed/4.8/) | [release source](https://ftp.gnu.org/gnu/sed/sed-4.8.tar.xz), [included](assets/vendor/licenses/sources/) |
| **GNU diffutils**: `diff`, `cmp` | 3.10 | **GNU GPL 3 or later** | [diffutils/3.10](assets/vendor/biowasm/diffutils/3.10/) | [release source](https://ftp.gnu.org/gnu/diffutils/diffutils-3.10.tar.xz); source, patch and build script [included](assets/vendor/licenses/) |
| Biowasm base module and the Aioli runner (`aioli.js`, which includes Comlink) | base 1.0.0; Aioli from the Biowasm CDN, series 3 | MIT. Comlink: Apache 2.0 (Copyright 2019 Google LLC) | [notice and MIT licence](assets/vendor/biowasm/LICENSE.txt); [Apache 2.0](assets/vendor/licenses/Apache-2.0.txt) | [biowasm](https://github.com/biowasm/biowasm), [aioli](https://github.com/biowasm/aioli), [comlink](https://github.com/GoogleChromeLabs/comlink) |

Every `.wasm` file also contains parts of the Emscripten runtime and its C libraries (musl, compiler-rt: MIT; Apache 2.0 with LLVM exception), and, where compressed files are read, zlib (HTSlib also bzip2 and liblzma). Their licences are in [assets/vendor/licenses/runtime-libraries](assets/vendor/licenses/runtime-libraries/). The changes made to the programs and to the Aioli runner are listed in [assets/vendor/biowasm/RUNTIME-PATCHES.txt](assets/vendor/biowasm/RUNTIME-PATCHES.txt) and in each program's `NOTICE.txt`.

## JavaScript libraries (bundled)

| Library | Version | Licence | Licence file |
| --- | --- | --- | --- |
| JSZip (zip files; includes pako) | 3.10.1 | MIT or GPL v3 (pako: MIT) | [assets/vendor/jszip/LICENSE.markdown](assets/vendor/jszip/LICENSE.markdown) |

## The terminal and the page

The terminal, its shell and the page around it (`assets/js`, `assets/css`) come from the Bioinformatics workbench (comparativechrono/bioinformatics-workbench). `gm5-term.js`, `app-gm5.js`, `practical.js`, `page-p1.js` and `gm5.css` were written for the GM5 sites; `practical.js` is adapted from the tutorial engine of the genomics practicals (comparativechrono/variant-practicals).

## The tutorial

The exercises (`data/unix_tutorial.zip`, put into the terminal's home folder by the page) and the text of the practical were adapted from a manual by Kristian Rother, shared through Academis (www.academis.eu), and are released under the Creative Commons Attribution-ShareAlike 3.0 licence.
