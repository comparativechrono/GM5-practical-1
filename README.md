# GM5 Practical 1: First steps on the Linux command line

This is the first practical of GM5 Bioinformatics (Cambridge Genomic Medicine Programme), set up as a web site so that students can do it again after the course, when they no longer have the course VM. The instructions are on the left of the page and a Linux terminal is on the right. The terminal runs in the browser, so there is nothing to install.

The site is at **https://comparativechrono.github.io/GM5-practical-1/** once GitHub Pages is switched on (see below). Practicals 2 to 7 are on a site of their own, [GM5-practicals-2-7](https://github.com/comparativechrono/GM5-practicals-2-7).

## What the students do

The practical is the Unix scavenger hunt from the course: six exercises in the folder `unix_tutorial`, each of which reveals some of the 22 characters of a hidden word. The page puts `unix_tutorial` into the terminal's home folder on the first visit, with the same permissions as on the VMs (the check programs can be run, and `exercise_6/check_permissions` cannot until the student uses `chmod`).

- The steps of each exercise tick themselves when the page sees the student do them, and the 22 boxes of the hidden word turn green when a character is right.
- The questions Q1.1 to Q1.7 have a box for the answer, and **Show answer** shows the expected one. *My answers* downloads the answers as an HTML file.
- Files and answers are kept in the student's browser (IndexedDB and local storage). Nothing is sent to a server. *My files* downloads everything as a zip, and a button in the first chapter puts back a fresh copy of `unix_tutorial`.

## How the terminal differs from the VM

The terminal is the one of the [Bioinformatics workbench](https://github.com/comparativechrono/bioinformatics-workbench): bash, with the GNU programs (coreutils, grep, sed, gawk, diffutils) compiled to WebAssembly, and `unzip`, `tar` and `gzip`. Most of the practical works exactly as on the VM. The differences are these.

- **The check programs.** The tutorial's check programs are Python 3 scripts, and the site has no Python. When a student runs one of them (`./check_code`, or `python3 check_code`), the terminal carries out the same steps in JavaScript and prints what the script prints, including its questions (`./file_size_check` waits for the student to type the size) and Python's error messages. A changed or new Python script does not run. The programs are in `assets/js/page-p1.js`.
- **df, top, ps, kill and ping.** A web page cannot see the computer's disks or programs, or send ping's network messages. `df` shows the browser's storage for the site as one disk mounted at `/`, `top` and `ps` show the terminal's own programs (bash and the command itself), and `ping` looks up the server's real address (through DNS over HTTPS) and then times web requests to the server. Each of them says so in the terminal. The column bar of `top`, the Use% of `df` and the IP address in the first line of `ping` are what the exercises need, and they are as on the VM.
- **nano** is an editor inside the terminal with nano's keys. Chrome and Edge keep Ctrl+W, Ctrl+T and Ctrl+N for themselves, which the first chapter of the practical mentions.
- **more and less** show a long text one screen at a time.

The commands of the practical package's test script for Practical 1 (`tests/p1.sh`) all pass in the site's terminal.

## Switching on GitHub Pages

In the repository's **Settings → Pages**, choose *Deploy from a branch*, the branch `main` and the folder `/ (root)`, and save. The site appears at the address above a minute or two later. The file `.nojekyll` tells GitHub Pages to serve the files as they are.

## Running it on your own computer

```
python3 serve.py 8000
```

then open http://localhost:8000 in Chrome, Edge, Firefox or Safari. (Opening `index.html` straight from the disk does not work: browsers do not run WebAssembly programs from `file://` pages.)

## Changing the practical

The page is built by `build/p1/build_p1.py` from the text in `build/p1/content.html`, the scripts in `build/p1` and `build/kit`, and a copy of the Bioinformatics workbench, which it only reads:

```
git clone https://github.com/comparativechrono/bioinformatics-workbench ../bioinformatics-workbench
python3 build/p1/build_p1.py --workbench ../bioinformatics-workbench
```

The build writes `index.html`, `assets/`, `data/`, `THIRD_PARTY.md` and `serve.py` afresh, and leaves `build/` and this README alone. To change the text of the practical, edit `build/p1/content.html` and build again. `build/kit` is shared with the site of Practicals 2 to 7: `gm5-term.js` (the terminal's additions), `practical.js` (chapters, ticks, questions, answers), `app-gm5.js` (the page) and `gm5.css`.

## Licences

The text of the practical and the exercise files were adapted from a manual by Kristian Rother, shared through Academis (www.academis.eu), and are released under the Creative Commons Attribution-ShareAlike 3.0 licence, © 2021–2026 Department of Medical Genetics. The programs and libraries that the site bundles keep their own licences: see [THIRD_PARTY.md](THIRD_PARTY.md). The GNU programs are under the GPL, and their source code and build recipes are in `assets/vendor/licenses`.
