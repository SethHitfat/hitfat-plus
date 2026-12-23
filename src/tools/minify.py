"""Minify the app's code and CSS with esbuild (24 Dec 2026).

This file never downloads anything and never sends anything. It uses esbuild if
the machine has it: $ESBUILD, or "esbuild" on the PATH (macOS: brew install
esbuild). Without it the build still works and ships the readable files: the app
is the same, only heavier.

Only spaces, comments and local names go. Functions and variables at the top
level keep their names, because onclick="..." and the tests call them by name."""
import os, shutil, subprocess, sys


def minify(text, kind):
    """kind is 'js' or 'css'. A syntax error in the source stops the build."""
    exe = os.environ.get('ESBUILD') or shutil.which('esbuild')
    if not exe:
        print('NOTE: %s not minified, esbuild is not installed (brew install esbuild)' % kind)
        return text
    flags = ['--loader=' + kind, '--minify-whitespace', '--charset=utf8', '--log-level=error', '--legal-comments=none']
    if kind == 'js':
        flags.append('--minify-identifiers')
    r = subprocess.run([exe] + flags, input=text.encode(), capture_output=True)
    if r.returncode:
        sys.exit('esbuild: ' + r.stderr.decode()[:1500])
    return r.stdout.decode()
