#!/usr/bin/env python3
"""Build the GM5 Practical 1 site.

    python3 build/p1/build_p1.py --workbench PATH [OUT_DIR]

PATH is a copy of the Bioinformatics workbench (github.com/comparativechrono/bioinformatics-workbench), from which the
terminal and its programs are taken; it is only read. OUT_DIR is the site: by default the top of this repository. Everything
in it is made afresh, except .git, build/ and README.md. The other parts come from build/kit (the GM5 kit, shared with the
site of Practicals 2 to 7) and this folder: content.html (the text of the practical), page-p1.js (the terminal's files
and the tutorial's check programs) and unix_tutorial.zip (the exercise files, as on the course VMs).
"""
import base64
import datetime
import json
import os
import shutil
import stat
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True  # (no __pycache__ next to the kit in the repository)
sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import sitekit as K  # noqa: E402

ZIP = os.path.join(HERE, 'unix_tutorial.zip')
KEEP = {'.git', 'build', 'README.md'}
PROGRAMS = {'exercise_1/directoryB/program': 'program', 'exercise_1/directoryC/file_size_check': 'file_size_check',
            'exercise_2/text_file_check': 'text_file_check', 'exercise_3/check_code': 'check_code',
            'exercise_3/check_junk': 'check_junk', 'exercise_6/check_disk': 'check_disk',
            'exercise_6/check_ping': 'check_ping', 'exercise_6/check_variable': 'check_variable',
            'exercise_6/check_permissions': 'check_permissions'}

WB_FILES = [
    'assets/js/core.js', 'assets/js/icons.js', 'assets/js/vfs.js', 'assets/js/shell.js', 'assets/js/shell-lang.js',
    'assets/js/tools-wasm.js', 'assets/js/shell-extra.js', 'assets/js/shell-wb.js', 'assets/js/terminal.js', 'assets/js/project.js',
    'assets/css/app.css', 'assets/css/genomics.css', 'assets/css/wb.css',
    'assets/vendor/jszip',
    'assets/vendor/biowasm/aioli.js', 'assets/vendor/biowasm/LICENSE.txt', 'assets/vendor/biowasm/RUNTIME-PATCHES.txt',
    'assets/vendor/biowasm/execio-source.txt', 'assets/vendor/biowasm/SHA256SUMS',
    'assets/vendor/biowasm/base', 'assets/vendor/biowasm/coreutils', 'assets/vendor/biowasm/gawk', 'assets/vendor/biowasm/grep',
    'assets/vendor/biowasm/sed', 'assets/vendor/biowasm/diffutils', 'assets/vendor/biowasm/htslib',
]
SCRIPTS = ['config.js', 'core.js', 'icons.js', 'vfs.js', 'shell.js', 'shell-lang.js', 'tools-wasm.js', 'shell-extra.js',
           'shell-wb.js', 'terminal.js', 'project.js', 'gm5-term.js', 'p1-files.js', 'practical.js', 'page-p1.js', 'app-gm5.js']

CONFIG = """/* =====================================================================
   Settings of the GM5 Practical 1 site.
   ===================================================================== */
window.MG_CONFIG = {
  /* the prefix of what the page keeps in the browser (files, answers, settings): sites on the same
     web address (github.io) must each have their own */
  storePrefix: 'gm5p1',
  hostname: 'gm5',
  /* the WebAssembly programs of the terminal */
  biowasmBase: 'assets/vendor/biowasm',
  /* My files: the name of the .zip of all files, and no uploads (the practical needs none) */
  zipName: 'gm5-practical-1-files',
  uploads: false,
  storageWarnMB: 400
};
"""


def tutorial_manifest():
    z = zipfile.ZipFile(ZIP)
    out = []
    for info in z.infolist():
        name = info.filename
        if not name.startswith('unix_tutorial/'):
            continue
        mode = (info.external_attr >> 16) & 0o7777
        t = int(datetime.datetime(*info.date_time).timestamp() * 1000)
        rel = name.rstrip('/')
        if name.endswith('/'):
            out.append({'p': rel, 'd': 1, 'm': mode or 0o755, 't': t})
            continue
        data = z.read(info)
        e = {'p': rel, 'm': mode or 0o644, 't': t, 's': len(data)}
        try:
            text = data.decode('utf-8')
            if '\x00' in text:
                raise UnicodeDecodeError('utf-8', b'', 0, 1, 'nul')
            e['text'] = text
        except UnicodeDecodeError:
            e['b64'] = base64.b64encode(data).decode()
        short = rel[len('unix_tutorial/'):]
        if short in PROGRAMS:
            e['py'] = PROGRAMS[short]
        out.append(e)
    # folders first, then files, each in the order of their paths
    out.sort(key=lambda e: (0 if e.get('d') else 1, e['p']))
    assert sum(1 for e in out if e.get('py')) == len(PROGRAMS), 'a check program is missing from the zip'
    return out


def page():
    content = open(os.path.join(HERE, 'content.html'), encoding='utf-8').read()
    scripts = '\n'.join(f'<script src="assets/js/{s}"></script>' for s in SCRIPTS)
    return f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GM5 Practical 1: First steps on the Linux command line</title>
<meta name="description" content="GM5 Bioinformatics, Practical 1: a Unix scavenger hunt in a Linux terminal that runs in your browser, for revision after the course.">
<link rel="icon" href="{K.FAVICON}">
<link rel="stylesheet" href="assets/css/app.css">
<link rel="stylesheet" href="assets/css/genomics.css">
<link rel="stylesheet" href="assets/css/wb.css">
<link rel="stylesheet" href="assets/css/gm5.css">
</head>
<body class="gm5" data-page="p1" data-title="GM5 Practical 1: First steps on the Linux command line" data-answers="show">
<div class="app">

  <header class="topbar">
    <button class="tbtn top-toggle" id="helpToggle" type="button" title="Show or hide the instructions (Ctrl+\\)" aria-controls="helpPane" aria-expanded="true"><!--ICON:sidebar--></button>
    <a class="brand" href="./" title="GM5 Practical 1">
      {K.BRAND_SVG}
      <div>
        <div class="brand-title">GM5 Practical 1</div>
        <div class="brand-sub">First steps on the Linux command line</div>
      </div>
    </a>
    <div class="spacer"></div>
    <div class="progress-wrap" title="Steps and questions done (saved in this browser)"><span class="progress-label">0% done</span><div class="progress"><i></i></div></div>
    <span class="store-status" id="storeStatus" title="Your files are kept in this browser, on this computer"></span>
    <button class="btn" id="answersBtn" type="button" title="Download or copy your answers"><!--ICON:download--><span>My answers</span></button>
    <button class="btn" id="userBtn" type="button" title="Your name in the terminal"><!--ICON:user--><span class="user-name">user</span></button>
    <button class="btn" id="projectBtn" type="button" title="Download all your files, or start afresh"><!--ICON:folder--><span>My files</span></button>
    <button class="btn" id="fullBtn" type="button" title="Full screen"><!--ICON:expand--><span>Full screen</span></button>
  </header>

  <div class="main">
    <aside class="tut help-pane" id="helpPane" aria-label="Instructions">
      <nav class="ch-nav" aria-label="Chapters"><button class="icon-btn help-collapse" id="helpCollapse" type="button" title="Hide the instructions, so that the terminal fills the window (Ctrl+\\)"><!--ICON:sidebarClose--></button></nav>
{content}
    </aside>

    <div class="splitter" role="separator" aria-orientation="vertical" title="Drag to change the width; double-click to reset it"></div>

    <section class="bench" aria-label="Workbench">
      <div class="wb-tabs" role="tablist">
        <button class="wb-tab rail-btn" type="button" id="helpRail" title="Show the instructions (Ctrl+\\)" hidden><!--ICON:sidebarOpen--><span>Instructions</span></button>
        <button class="wb-tab on" type="button" role="tab" data-wb="terminal" title="Terminal"><!--ICON:terminal--><span class="lbl">Terminal</span><span class="dot"></span></button>
      </div>
      <div class="wb-body">
        <div class="wb-pane" data-wb="terminal"><div id="termRoot"></div></div>
      </div>
    </section>
  </div>
</div>

<noscript><p style="padding:20px">This page needs JavaScript.</p></noscript>

{scripts}
</body>
</html>
"""


LICENCE_NOTES = """Licences, sources and build recipes of the bundled programs
===========================================================
This folder belongs to the WebAssembly programs in ../biowasm/. Some of them are under the GNU General Public
License, which asks whoever distributes the programs to offer their source code and build scripts in the same place.

GPL-3.0.txt                    the GNU General Public License, version 3
Apache-2.0.txt                 the Apache License, version 2.0, for Comlink, which is part of ../biowasm/aioli.js
sources/                       the source code of the GPL programs, as released: coreutils 8.32, diffutils 3.10,
                                 gawk 5.1.0, grep 3.7 and 3.11 and sed 4.8 (GNU), and PCRE2 10.42 (BSD), which is part
                                 of the grep that carries out "grep -P"
source-archives.json           where each archive came from, its size and SHA-256
biowasm-build/                 the Biowasm recipes (scripts and patches) with which the programs other than diff, cmp
                                 and the grep for "grep -P" were compiled, from one pinned commit
biowasm-build-manifest.json    the list of those files, with their addresses and SHA-256
diffutils-build/               how diff and cmp (GNU diffutils) were compiled: patch, build script, instructions
grep-perl-build/               how GNU grep 3.11 with PCRE2 10.42 ("grep -P") was compiled
runtime-libraries/             the licences of the libraries that are part of every program (Emscripten's runtime,
                                 musl, LLVM's libraries, zlib, bzip2, liblzma)
local-patches/                 the one-byte change made to the coreutils programs and grep (unbuffered output), and
                                 the day-of-year fix in the loaders of date and gawk
SHA256SUMS                     checksums of everything in this folder

These files come from the Bioinformatics workbench, on which this site is built. Next to each program in
../biowasm/NAME/VERSION/ are its licence, a NOTICE.txt (origin and local changes) and SHA256SUMS.
"""


def third_party():
    rows = K.third_party_rows(['GNU coreutils', 'GNU Awk', '**GNU grep**', 'GNU grep with PCRE2', '**GNU sed**', 'GNU diffutils',
                               'HTSlib utilities', 'Biowasm base module'])
    js = K.third_party_rows(['JSZip'])
    head = '| Program | Version | Licence | Folder | Upstream source |\n| --- | --- | --- | --- | --- |'
    jhead = '| Library | Version | Licence | Licence file |\n| --- | --- | --- | --- |'
    return f"""# Third-party software

This site bundles independently licensed programs and libraries. Each keeps its own licence: the MIT licence of the Biowasm build framework does not relicense the programs it compiled, and none of these licences applies to the site's own text and code. Keep each component's notices and licence files when copying or redistributing its files.

## Command-line programs (WebAssembly, run in the browser)

These are the real programs, compiled to WebAssembly. Each folder `assets/vendor/biowasm/NAME/VERSION/` holds the program, its licence, a `NOTICE.txt` (origin and local changes) and `SHA256SUMS`. The programs that are under the GNU General Public License have their source code, and the recipes they were built with, in [assets/vendor/licenses](assets/vendor/licenses/) (see its README.txt).

{head}
{chr(10).join(rows)}

Every `.wasm` file also contains parts of the Emscripten runtime and its C libraries (musl, compiler-rt: MIT; Apache 2.0 with LLVM exception), and, where compressed files are read, zlib (HTSlib also bzip2 and liblzma). Their licences are in [assets/vendor/licenses/runtime-libraries](assets/vendor/licenses/runtime-libraries/). The changes made to the programs and to the Aioli runner are listed in [assets/vendor/biowasm/RUNTIME-PATCHES.txt](assets/vendor/biowasm/RUNTIME-PATCHES.txt) and in each program's `NOTICE.txt`.

## JavaScript libraries (bundled)

{jhead}
{chr(10).join(js)}

## The terminal and the page

The terminal, its shell and the page around it (`assets/js`, `assets/css`) come from the Bioinformatics workbench (comparativechrono/bioinformatics-workbench). `gm5-term.js`, `app-gm5.js`, `practical.js`, `page-p1.js` and `gm5.css` were written for the GM5 sites; `practical.js` is adapted from the tutorial engine of the genomics practicals (comparativechrono/variant-practicals).

## The tutorial

The exercises (`data/unix_tutorial.zip`, put into the terminal's home folder by the page) and the text of the practical were adapted from a manual by Kristian Rother, shared through Academis (www.academis.eu), and are released under the Creative Commons Attribution-ShareAlike 3.0 licence.
"""


def main():
    args = sys.argv[1:]
    if '--workbench' not in args or args.index('--workbench') + 1 >= len(args):
        raise SystemExit(__doc__)
    i = args.index('--workbench')
    K.WB = os.path.abspath(args[i + 1])
    del args[i:i + 2]
    if not os.path.exists(os.path.join(K.WB, 'assets/js/terminal.js')):
        raise SystemExit(f'{K.WB} is not a copy of the Bioinformatics workbench')
    out = os.path.abspath(args[0]) if args else os.path.abspath(os.path.join(HERE, '..', '..'))
    os.makedirs(out, exist_ok=True)
    for name in os.listdir(out):
        if name in KEEP:
            continue
        p = os.path.join(out, name)
        shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.remove(p)
    for rel in WB_FILES:
        K.copy(rel, out)
    for f in ['gm5-term.js', 'app-gm5.js', 'practical.js']:
        K.copy('js/' + f, out, K.KIT, 'assets/js/' + f)
    K.copy('css/gm5.css', out, K.KIT, 'assets/css/gm5.css')
    K.copy('page-p1.js', out, HERE, 'assets/js/page-p1.js')
    K.copy('serve.py', out, K.KIT, 'serve.py')
    open(os.path.join(out, 'assets/js/config.js'), 'w').write(CONFIG)
    files = tutorial_manifest()
    open(os.path.join(out, 'assets/js/p1-files.js'), 'w').write(
        '/* The files of ~/unix_tutorial, from data/unix_tutorial.zip (written by the build: do not edit) */\n'
        'window.P1_FILES = ' + json.dumps(files, ensure_ascii=False, separators=(',', ':')) + ';\n')
    os.makedirs(os.path.join(out, 'data'), exist_ok=True)
    shutil.copy2(ZIP, os.path.join(out, 'data/unix_tutorial.zip'))
    html_text = K.with_icons(page())
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html_text)
    K.licenses(out, ['coreutils', 'diffutils', 'gawk', 'grep', 'sed'], LICENCE_NOTES)
    open(os.path.join(out, 'THIRD_PARTY.md'), 'w', encoding='utf-8').write(third_party())
    open(os.path.join(out, '.nojekyll'), 'w').close()
    K.check_links(out)
    n = sum(len(fs) for _, _, fs in os.walk(out) if '.git' not in _)
    size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(out) if '/.git' not in r for f in fs)
    print(f'built {out}: {n} files, {size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
