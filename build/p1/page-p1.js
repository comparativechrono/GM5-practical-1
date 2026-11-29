/* =====================================================================
   GM5 Practical 1: the terminal and its files.

   - ~/unix_tutorial is put in place on the first visit (window.P1_FILES,
     written by the build from unix_tutorial.zip), with the permissions it
     has on the course VMs; "Put back a fresh copy" does it again;
   - the tutorial's check programs are Python 3 scripts. This site has no
     Python, so when one of them is run (./check_code, python3 check_code)
     the terminal carries out the same steps in JavaScript, printing what
     the script prints. A changed or new Python script is not run;
   - only the programs that this site carries are offered;
   - the 22 boxes of the hidden word.
   ===================================================================== */
(function () {
  'use strict';
  const MG = window.MG;
  const { h, esc, bus, toast, store, $, $$ } = MG;
  const CFG = MG.config;
  const B = MG.shellBuiltins;
  MG.app = MG.app || {};
  MG.page = MG.page || {};
  MG.actions = MG.actions || {};
  MG.checks = MG.checks || {};

  const HOME = '/home/user';
  const TUT = HOME + '/unix_tutorial';
  MG.app.HOME = HOME;
  const FILES = window.P1_FILES || [];

  /* ------------------------------------------------------------------
     the tutorial's files
     ------------------------------------------------------------------ */
  function b64bytes(s) {
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  /** put unix_tutorial into the home folder, as unzip puts it there (with its permissions and dates) */
  function seedTutorial(fs) {
    for (const f of FILES) {
      const path = HOME + '/' + f.p;
      if (f.d) {
        fs.mkdirp(path);
        const e = fs.entries.get(path);
        if (e) {
          e.mtime = f.t;
          if (f.m != null && f.m !== 0o755) e.perm = f.m;
        }
        continue;
      }
      const entry = f.b64 != null ? { kind: 'blob', blob: new Blob([b64bytes(f.b64)]), size: f.s } : { kind: 'text', text: f.text };
      entry.mtime = f.t;
      if (f.m & 0o100) entry.mode = 'x';
      if (f.m != null && f.m !== 0o644 && f.m !== 0o755) entry.perm = f.m;
      fs.put(path, entry);
    }
    // (the dates of the folders: putting files into them made them "changed now")
    for (const f of FILES) if (f.d) {
      const e = fs.entries.get(HOME + '/' + f.p);
      if (e) e.mtime = f.t;
    }
  }
  function removeTree(fs, root) {
    for (const p of Array.from(fs.entries.keys()).sort().reverse()) if (p === root || p.startsWith(root + '/')) fs.remove(p);
  }
  MG.actions.freshTutorial = async () => {
    const fs = MG.app.fs;
    const ok = await MG.confirmBox('Put back a fresh copy of unix_tutorial?', `<p>This deletes the folder <code>~/unix_tutorial</code>, with everything you made or changed in it, and puts the tutorial's files back as they were at the start.</p>`, 'Put back a fresh copy', { danger: true });
    if (!ok) return;
    removeTree(fs, TUT);
    seedTutorial(fs);
    if (fs.cwd === TUT || fs.cwd.startsWith(TUT + '/')) fs.cwd = HOME;
    const T = MG.app.term;
    if (T) {
      T._renderPrompt();
      T.note('~/unix_tutorial is back as it was at the start.');
    }
    toast('A fresh copy of <b>~/unix_tutorial</b> is in place.', 'ok');
  };

  async function setupFs() {
    const fs = new MG.VFS(HOME);
    await MG.project.restore(fs, [HOME]);
    fs.cwd = HOME;
    MG.project.watch(fs);
    // the first visit: the tutorial's files (again if the browser did not keep them – a private window)
    const SEED = 1;
    if (Number(store.get('seeded', 0)) < SEED || !fs.exists(TUT)) {
      if (!fs.exists(TUT)) seedTutorial(fs);
      MG.project
        .flush()
        .then(() => store.set('seeded', SEED))
        .catch(() => {});
    }
    return fs;
  }

  /* ------------------------------------------------------------------
     the programs of this site
     ------------------------------------------------------------------ */
  const KEEP_TOOLS = new Set(['cat', 'head', 'tail', 'wc', 'sort', 'uniq', 'cut', 'tr', 'tee', 'comm', 'join', 'paste', 'seq', 'fold', 'shuf', 'md5sum', 'date', 'awk', 'gawk', 'grep', 'egrep', 'fgrep', 'sed', 'diff', 'cmp', 'gzip', 'gunzip', 'zcat', 'zgrep', 'bgzip']);
  for (const name of Object.keys(MG.shellTools)) if (!KEEP_TOOLS.has(name)) delete MG.shellTools[name];
  // (commands of the workbench that need its other tabs, Python or R: not on this site)
  ['pip', 'pip3', 'R', 'Rscript', 'snakemake', 'igv', 'network', 'rstudio', 'spyder', 'dot', 'open', 'xdg-open', 'jupyter', 'needleman_wunsch', 'smith_waterman', 'lcs'].forEach((n) => delete B[n]);
  const NO_EDITOR = (ctx) => {
    ctx.err(`bash: ${ctx.name}: command not found\n`);
    ctx.io.note(`${ctx.name} is not on this site: the editor here is nano (nano FILE).`);
    return 127;
  };
  ['vim', 'vi', 'emacs', 'edit', 'code', 'gedit'].forEach((n) => (B[n] = NO_EDITOR));

  /* ------------------------------------------------------------------
     the check programs (Python 3 on the course VMs), carried out here
     ------------------------------------------------------------------ */
  const norm = (t) => String(t).replace(/\r/g, '').replace(/\s+$/, '');
  const PROGRAMS = new Map(); // the exact text of a check program → its name
  for (const f of FILES) if (f.py && f.text != null) PROGRAMS.set(norm(f.text), f.py);
  const lineOf = (name, code) => {
    const f = FILES.find((x) => x.py === name);
    const i = f ? f.text.split('\n').findIndex((l) => l.includes(code)) : -1;
    return i + 1;
  };
  class PyExit extends Error {
    constructor(code) {
      super('exit');
      this.exitCode = code;
    }
  }
  function traceback(ctx, file, prog, code, error) {
    ctx.err(`Traceback (most recent call last):\n  File "${file}", line ${lineOf(prog, code)}, in <module>\n    ${code.trim()}\n${error}\n`);
    throw new PyExit(error === 'KeyboardInterrupt' ? 130 : 1);
  }
  const print = (ctx, s = '') => ctx.out(s + '\n');
  const reveal = (...n) => n.forEach((x) => bus.emit('p1:char', { n: String(x) }));

  /** input() of Python: EOF and Ctrl+C end the program with Python's message */
  async function input(ctx, file, prog, code, prompt) {
    let v;
    try {
      v = await MG.gm5.input(ctx, prompt);
    } catch (e) {
      if (e && e.interrupt) traceback(ctx, file, prog, code, 'KeyboardInterrupt');
      throw e;
    }
    if (v == null) {
      ctx.out('\n');
      traceback(ctx, file, prog, code, 'EOFError: EOF when reading a line');
    }
    return v;
  }
  const exists = (ctx, p) => ctx.fs.exists(p);
  const isfile = (ctx, p) => ctx.fs.exists(p) && !ctx.fs.isDir(p);
  function listdir(ctx, file, prog, code, p) {
    if (!ctx.fs.exists(p)) traceback(ctx, file, prog, code, `FileNotFoundError: [Errno 2] No such file or directory: '${p}'`);
    if (!ctx.fs.isDir(p)) traceback(ctx, file, prog, code, `NotADirectoryError: [Errno 20] Not a directory: '${p}'`);
    return ctx.fs.list(p).map((c) => c.name);
  }
  /** the environment that a program sees: the exported variables */
  function environ(ctx) {
    const st = (ctx.opts && ctx.opts.st) || ctx.shell._top();
    const exported = new Set(st.exported || Object.keys(ctx.env));
    const env = {};
    for (const k of exported) if (typeof ctx.env[k] === 'string') env[k] = ctx.env[k];
    return env;
  }

  const RUN = {
    async program(ctx) {
      print(ctx, "\nThe third character is '" + String.fromCharCode(84) + "'.\n");
      reveal(3);
    },
    async file_size_check(ctx, file) {
      const size = await input(ctx, file, 'file_size_check', "size = input('\\nPlease enter the text file size: ')", '\nPlease enter the text file size: ');
      if (['65', '66', '67'].includes(size.trim())) {
        print(ctx, "\nCorrect! The fourth character is '" + String.fromCharCode(69) + "'.\n");
        print(ctx, 'Did you know:    \n    The solution is something of which about three million exist.\n    ');
        reveal(4);
      } else {
        print(ctx, '\nSorry, please try again.\n');
        if (!/^\d+$/.test(size)) print(ctx, "Try to enter the size as a single number, e.g. '123'");
      }
    },
    async text_file_check(ctx) {
      for (const fn of listdir(ctx, '', 'text_file_check', '', '.')) {
        if (fn === 'text_file_check' || !isfile(ctx, fn)) continue;
        let text;
        try {
          const bytes = await ctx.fs.readBytes(fn);
          text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } catch (e) {
          continue; // (as Python: a file that is not text is passed over)
        }
        if (text.toLowerCase().includes('please give me solution 2.2')) {
          print(ctx, `\nYour file '${fn}' was found to contain the correct phrase.\n\nThe sixth character is '${String.fromCharCode(79)}'.\n`);
          reveal(6);
          return;
        }
      }
      print(ctx, `\nSorry, no file containing the phrase \n\n"Please give me solution 2.2" \n\nwas found in the directory ${ctx.fs.cwd}\n`);
    },
    async check_code(ctx, file) {
      if (!exists(ctx, 'solution')) return print(ctx, "\nSorry, the directory 'solution' is not there.\n");
      if (!exists(ctx, 'solution/code.txt')) return print(ctx, "\nSorry, the file 'code.txt' was not found in the \ndirectory 'solution'.\n");
      if (ctx.fs.isDir('solution/code.txt')) traceback(ctx, file, 'check_code', "for line in open('solution/code.txt'):", "IsADirectoryError: [Errno 21] Is a directory: 'solution/code.txt'");
      let out = "\nWorked! The next two characters of the solution are:\n    '";
      const text = await ctx.fs.readText('solution/code.txt');
      const lines = text.split('\n');
      if (lines[lines.length - 1] === '') lines.pop();
      for (const line of lines) {
        const s = line.trim();
        if (!/^[-+]?\d+$/.test(s.replace(/_/g, ''))) traceback(ctx, file, 'check_code', 'char = chr(int(line.strip()))', `ValueError: invalid literal for int() with base 10: '${s}'`);
        const n = parseInt(s.replace(/_/g, ''), 10);
        if (n < 0 || n > 0x10ffff) traceback(ctx, file, 'check_code', 'char = chr(int(line.strip()))', 'ValueError: chr() arg not in range(0x110000)');
        out += String.fromCodePoint(n);
      }
      out += "'\n";
      print(ctx, out);
      if (out.includes("'DY'")) reveal(7, 8);
    },
    async check_junk(ctx, file) {
      if (exists(ctx, 'junk.txt')) print(ctx, "\nSorry, the file 'junk.txt' is still there.\n");
      else {
        print(ctx, `\nThe junk file has been deleted!\n\nThe ninth character of the solution is '${String.fromCharCode(84)}'\n`);
        reveal(9);
      }
      const n = listdir(ctx, file, 'check_junk', "n = len(os.listdir('data'))", 'data').length;
      if (n > 0) print(ctx, `The data/ directory still contains ${n} files.\n`);
      else {
        print(ctx, `The data directory is empty.\n\nThe tenth character of the solution is '${String.fromCharCode(69)}'\n`);
        reveal(10);
      }
    },
    async check_disk(ctx, file) {
      const root = String(await MG.gm5.diskUse());
      const answer = await input(ctx, file, 'check_disk', 'answer = input("""', "\nPlease enter how many percent of the root disk ('/') are full.\n");
      if (answer === root || answer === root + '%') {
        print(ctx, `\nCorrect. \n\nThe 18th character is '${String.fromCharCode(78)}'.\n`);
        reveal(18);
      } else print(ctx, '\nSorry, please try again.\n');
    },
    async check_ping(ctx, file) {
      const answer = await input(ctx, file, 'check_ping', 'answer = input("""', '\nPlease enter the IP address of www.google.com\n(an IP address is something that looks like this:\n    91.198.174.232\n)\n');
      if (/\d+\.\d+\.\d+\.\d+/.test(answer)) {
        print(ctx, `\nCorrect. \n\nThe 20th character is '${String.fromCharCode(67)}'.\n`);
        reveal(20);
      } else print(ctx, '\nSorry, please try again.\n');
    },
    async check_variable(ctx) {
      const env = environ(ctx);
      const v = env.SOLUTION != null ? env.SOLUTION : '--- not set ---';
      if (/6\.3/.test(v)) {
        print(ctx, `\nThe environment variable was set correctly. \n\nThe 19th character is '${String.fromCharCode(73)}'.\n`);
        reveal(19);
      } else print(ctx, `\nSorry, in the SOLUTION variable the value '${v}' was found \ninstead of '6.3'.\n`);
    },
    async check_permissions(ctx) {
      print(ctx, `\nThe permission for execution was set correctly\n(otherwise you wouldn't see this). \n\nThe 16th character is '${String.fromCharCode(71)}'.\nThe 17th character is '${String.fromCharCode(79)}'.\n\n`);
      reveal(16, 17);
    }
  };

  const NO_PYTHON = 'This site has no Python. It carries out the tutorial\'s check programs (and copies of them) itself; the course VMs have Python 3 for anything else.';
  async function python(ctx) {
    const a = ctx.args.slice();
    while (a.length && /^-[BEIOSsuv]+$/.test(a[0])) a.shift();
    if (!a.length || a[0] === '-i') {
      ctx.err('python3: no interactive Python on this site\n');
      ctx.io.note(NO_PYTHON);
      return 1;
    }
    if (a[0] === '--version' || a[0] === '-V') {
      ctx.err('python3: no Python on this site\n');
      ctx.io.note(NO_PYTHON);
      return 1;
    }
    if (a[0] === '-c' || a[0] === '-m') {
      ctx.err(`python3: ${a[0]} cannot be used on this site\n`);
      ctx.io.note(NO_PYTHON);
      return 1;
    }
    const script = a[0];
    const e = ctx.fs.get(script);
    if (!e) {
      ctx.err(`python3: can't open file '${ctx.fs.resolve(script)}': [Errno 2] No such file or directory\n`);
      return 2;
    }
    if (e.kind === 'dir') {
      ctx.err(`python3: can't find '__main__' module in '${ctx.fs.resolve(script)}'\n`);
      return 1;
    }
    const prog = PROGRAMS.get(norm(await ctx.fs.readText(script)));
    if (!prog) {
      ctx.err(`python3: cannot run ${script} on this site\n`);
      ctx.io.note(NO_PYTHON + ' This script is not one of them, or it has been changed.');
      return 1;
    }
    const file = script.startsWith('/') ? script : ctx.fs.cwd + '/' + script;
    try {
      await RUN[prog](ctx, file);
      return 0;
    } catch (err) {
      if (err instanceof PyExit) return err.exitCode;
      throw err;
    }
  }
  B.python3 = python;
  B.python = python;
  /* A Python script without x: bash says "Permission denied", and nothing else (the workbench adds a hint that
     suggests  bash FILE, which would not run a Python script) */
  const dispatch0 = MG.Shell.prototype.dispatch;
  MG.Shell.prototype.dispatch = async function (name, ctx) {
    if (name && name.includes('/') && !MG.shellBuiltins[name]) {
      const e = this.fs.get(name);
      if (e && e.kind !== 'dir' && e.mode !== 'x') {
        let first = '';
        try {
          first = (await this.fs.readText(name)).split('\n', 1)[0];
        } catch (x) {
          first = '';
        }
        if (/^#!.*python/.test(first)) {
          ctx.err(`bash: ${name}: Permission denied\n`);
          return 126;
        }
      }
    }
    return dispatch0.call(this, name, ctx);
  };

  /* the list of commands on this site */
  B.help = (ctx) => {
    ctx.out(
      [
        'The commands of this terminal (bash, in your browser):',
        '',
        '  Moving about     pwd  cd  ls (-l -a -h)  tree  find',
        '  Files            cat  more  less  head  tail  wc  file  stat  du',
        '                   mkdir  cp  mv  rm (-r)  rmdir  touch  chmod  ln',
        '  Editing          nano FILE   (Ctrl+O saves, Ctrl+X leaves)',
        '  Text             grep  sort  uniq  cut  tr  diff  cmp  sed  awk  paste  join  comm',
        '  Archives         unzip  zip  tar (-x -c -t -z -f)  gzip  gunzip  zcat',
        '  The system       df (-h)  top  ps  kill  env  export  echo  printf  history  whoami  date',
        '  The network      ping -c 4 HOST',
        '  Help             man COMMAND   COMMAND --help   help',
        '  To your computer download FILE   (saves a file or a folder from here)',
        '',
        'Keys: Tab completes a name, ↑ and ↓ bring back earlier commands, Ctrl+C stops a command, Ctrl+L clears.',
        'df, top, ps and ping show what a web page can know: each says what it shows.',
        ''
      ].join('\n')
    );
    return 0;
  };

  /* Save session: as a shell script (there are no notebooks on this site) */
  if (MG.termSession) {
    MG.termSession.menu = function (anchor, T) {
      const n = this.entries(T).length;
      if (!n) {
        toast('Nothing to save yet: run some commands first.', 'warn');
        return;
      }
      const name = `practical-1-session-${this.stamp()}`;
      MG.popmenu(anchor, [['code', `Download the ${n} command${n === 1 ? '' : 's'} as a shell script (.sh)`, () => MG.downloadText(this.toSh(T), name + '.sh', 'text/x-shellscript')]]);
    };
  }

  /* ------------------------------------------------------------------
     the page
     ------------------------------------------------------------------ */
  MG.page.firstBench = 'terminal';
  MG.page.init = async function () {
    const fs = (MG.app.fs = await setupFs());
    MG.app.term = new MG.TerminalUI(document.getElementById('termRoot'), {
      fs,
      hostname: CFG.hostname || 'gm5',
      env: {},
      askAI: false,
      welcome: 'This is a Linux terminal (bash) running in your browser. Your files are in your home folder, ~ (/home/user), and the tutorial is in ~/unix_tutorial. Type  help  for the commands.'
    });
    MG.project.persist();
  };
  MG.page.lazy = { terminal: () => {} };
  MG.page.shown = {
    terminal: (pane, opts) => {
      if (MG.app.term && !(opts && opts.resize) && !window.matchMedia('(max-width: 900px)').matches) MG.app.term.focus();
    }
  };
  MG.page.beforeReset = async () => {
    store.remove('seeded');
    store.remove('termHistory');
  };

  /* ------------------------------------------------------------------
     the hidden word: 22 boxes, each checks itself
     ------------------------------------------------------------------ */
  const WORD = [65, 80, 84, 69, 78, 79, 68, 89, 84, 69, 83, 80, 65, 84, 65, 71, 79, 78, 73, 67, 85, 83];
  function wordState() {
    const st = MG.practical.state;
    if (!Array.isArray(st.word)) st.word = new Array(22).fill('');
    return st.word;
  }
  function renderWords() {
    $$('.word').forEach((box) => {
      const from = Number(box.dataset.from || 1), to = Number(box.dataset.to || 22);
      box.innerHTML = '';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', `Characters ${from} to ${to} of the hidden word`);
      for (let i = from; i <= to; i++) {
        const inp = h('input.wch', { type: 'text', maxlength: '1', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': `Character ${i}`, dataset: { i: String(i) } });
        const cell = h('label.wcell', inp, h('span.wnum', String(i)));
        box.appendChild(cell);
      }
    });
    $$('.word input.wch').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.i);
        const v = inp.value.slice(-1).toUpperCase();
        inp.value = v;
        wordState()[i - 1] = v;
        MG.practical.save();
        paintWords();
        if (v) {
          const next = inp.closest('.word').querySelector(`input[data-i="${i + 1}"]`);
          if (next) next.focus();
        }
        bus.emit('p1:word', { i, ok: v.charCodeAt(0) === WORD[i - 1], all: WORD.every((c, k) => (wordState()[k] || '').charCodeAt(0) === c) });
      });
      inp.addEventListener('keydown', (e) => {
        const i = Number(inp.dataset.i);
        const go = (j) => {
          const t = inp.closest('.word').querySelector(`input[data-i="${j}"]`);
          if (t) {
            e.preventDefault();
            t.focus();
            t.select();
          }
        };
        if (e.key === 'ArrowLeft' || (e.key === 'Backspace' && !inp.value)) go(i - 1);
        else if (e.key === 'ArrowRight') go(i + 1);
      });
    });
    paintWords();
  }
  function paintWords() {
    const w = wordState();
    $$('.word input.wch').forEach((inp) => {
      const i = Number(inp.dataset.i);
      const v = w[i - 1] || '';
      if (document.activeElement !== inp) inp.value = v;
      const cell = inp.parentNode;
      cell.classList.toggle('ok', !!v && v.charCodeAt(0) === WORD[i - 1]);
      cell.classList.toggle('bad', !!v && v.charCodeAt(0) !== WORD[i - 1]);
    });
    const all = WORD.every((c, k) => (w[k] || '').charCodeAt(0) === c);
    $$('.word-done').forEach((el) => (el.hidden = !all));
  }
  /* a task that needs some boxes right: data-check="word:1-4" */
  MG.checks.word = (type, d, arg) => {
    const [a, b] = String(arg || '1-22').split('-').map(Number);
    const w = wordState();
    for (let i = a; i <= (b || a); i++) if ((w[i - 1] || '').charCodeAt(0) !== WORD[i - 1]) return false;
    return true;
  };
  bus.on('practical:ready', renderWords);
})();
