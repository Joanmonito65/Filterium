#!/usr/bin/env python3

import os
import json
import re
import sys

if len(sys.argv) == 1 or not sys.argv[1]:
    raise SystemExit('Build dir missing.')

proj_dir = os.path.join(os.path.split(os.path.abspath(__file__))[0], '..')
build_dir = os.path.abspath(sys.argv[1])

with open(os.path.join(proj_dir, 'dist', 'version'), encoding='utf-8') as f:
    upstream_version = f.read().strip()

with open(os.path.join(proj_dir, 'package.json'), encoding='utf-8') as f:
    package = json.load(f)

filterium_version = package.get('version', '')
stage = package.get('filteriumStage', '')
build = package.get('filteriumBuild')
if re.fullmatch(r'\d+\.\d+\.\d+', filterium_version) is None:
    raise SystemExit('package.json version must be a three-part Filterium version.')
if stage not in ('', 'a', 'b', 'p'):
    raise SystemExit('package.json filteriumStage must be empty, a, b, or p.')
if re.fullmatch(r'\d+\.\d+\.\d+', upstream_version) is None:
    raise SystemExit('dist/version must be a three-part upstream version.')
if isinstance(build, int) is False or build < 1 or build > 65535:
    raise SystemExit('package.json filteriumBuild must be an integer from 1 to 65535.')

version_name = f'{filterium_version}{stage}x{upstream_version}'
manifest_version = f'{upstream_version}.{build}'

manifest_out = {}
manifest_out_file = os.path.join(build_dir, 'manifest.json')
with open(manifest_out_file) as f:
    manifest_out = json.load(f)

manifest_out['version'] = manifest_version
manifest_out['version_name'] = version_name

# Development build? If so, modify name accordingly.
match = re.search(r'^\d+\.\d+\.\d+\.\d+$', manifest_version)
if match and manifest_out.get('name') != 'Filterium':
    manifest_out['name'] += ' development build'
    manifest_out['short_name'] += ' dev build'
    manifest_out['browser_action']['default_title'] += ' dev build'

with open(manifest_out_file, 'w') as f:
    json.dump(manifest_out, f, indent=2, separators=(',', ': '), sort_keys=True)
    f.write('\n')
