import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync, cpSync, mkdirSync, symlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { initialize } from '../../../src/init/init.mjs';
import { validate as validateRepo } from '../../../src/validation/validate.mjs';

const commandNames = ['plan-concept', 'plan-development', 'plan-feature', 'plan-maintain', 'plan-product', 'plan-use-case'];
const workflowNames = ['concept', 'development-plan', 'feature', 'maintain', 'product', 'use-case'];
const root = path.resolve(import.meta.dirname, '../../..');
const json = rel => JSON.parse(readFileSync(path.join(root, rel), 'utf8'));

test('all hosts expose the plan-product facade, 6 workflow references, and 6 commands with matching version', () => {
  assert.deepEqual(readdirSync(path.join(root, 'skills')).sort(), ['plan-product']);
  assert.equal(existsSync(path.join(root, 'skills/plan-product/workflows')), false);
  assert.deepEqual(
    readdirSync(path.join(root, 'skills/plan-product/references')).sort(),
    ['guide-configuration-and-paths.md', ...workflowNames.map(w => `workflow-${w}.md`)].sort()
  );
  assert.deepEqual(
    readdirSync(path.join(root, 'commands')).sort(),
    commandNames.map(name => `${name}.md`)
  );

  const facade = readFileSync(path.join(root, 'skills/plan-product/SKILL.md'), 'utf8');
  assert.match(facade, new RegExp('^---\nname: plan-product\ndescription: [\\s\\S]*Use this skill when', 'm'));
  assert.ok(facade.includes('> [!IMPORTANT] Scope Directive'));

  for (const name of commandNames) {
    const command = readFileSync(path.join(root, `commands/${name}.md`), 'utf8');
    assert.ok(command.includes('`plan-product`'));
  }
  for (const w of workflowNames) {
    const workflow = readFileSync(path.join(root, `skills/plan-product/references/workflow-${w}.md`), 'utf8');
    assert.ok(workflow.includes('> [!IMPORTANT] Scope Directive'));
    for (const [, modPath] of workflow.matchAll(/\$\{PLUGIN_ROOT\}\/((?:src|scripts)\/[\w/.-]+)/g)) {
      assert.ok(existsSync(path.join(root, modPath)), modPath);
    }
  }

  const rootManifest = json('plugin.json');
  assert.equal(rootManifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.equal(rootManifest.license, 'Apache-2.0');
  assert.equal(typeof rootManifest.homepage, 'string');
  assert.equal(typeof rootManifest.repository, 'string');
  const pkgManifest = json('package.json');
  assert.equal(pkgManifest.license, rootManifest.license);
  assert.equal(pkgManifest.homepage, rootManifest.homepage);
  for (const hostRel of [
    '.claude-plugin/plugin.json',
    '.codex-plugin/plugin.json',
    '.cursor-plugin/plugin.json',
  ]) {
    const hostManifest = json(hostRel);
    assert.deepEqual(hostManifest.author, rootManifest.author, hostRel);
    assert.equal(hostManifest.homepage, rootManifest.homepage, hostRel);
    assert.equal(hostManifest.repository, rootManifest.repository, hostRel);
    assert.equal(hostManifest.license, rootManifest.license, hostRel);
    assert.deepEqual(hostManifest.keywords, rootManifest.keywords, hostRel);
  }
  for (const file of [
    'plugin.json',
    'package.json',
    '.claude-plugin/plugin.json',
    '.codex-plugin/plugin.json',
    '.cursor-plugin/plugin.json',
    'gemini-extension.json',
  ]) {
    const manifest = json(file);
    assert.equal(manifest.version, rootManifest.version, file);
    assert.equal(manifest.name, 'plan-product', file);
  }
  const geminiManifest = json('gemini-extension.json');
  assert.deepEqual(Object.keys(geminiManifest).sort(), ['description', 'name', 'version']);
  assert.equal('contextFileName' in geminiManifest, false);
  const tesslManifest = json('.tessl-plugin/plugin.json');
  assert.equal(tesslManifest.version, rootManifest.version);
  assert.equal(tesslManifest.name, 'nyssa-ai/plan-product');
  assert.equal(tesslManifest.skills, './skills');
  assert.equal(json('package-lock.json').version, rootManifest.version);
  assert.deepEqual(Object.keys(json('package-lock.json').packages), ['']);
  assert.equal(
    readFileSync(path.join(root, 'AGENTS.md'), 'utf8'),
    readFileSync(path.join(root, 'CLAUDE.md'), 'utf8')
  );
});

test('active skills, workflows, commands, templates, docs, and evals align with locked UL and 5-root contracts', () => {
  const activeFiles = [
    'README.md',
    'AGENTS.md',
    'CLAUDE.md',
    'skills/plan-product/SKILL.md',
    'skills/plan-product/references/guide-configuration-and-paths.md',
    ...workflowNames.map(w => `skills/plan-product/references/workflow-${w}.md`),
    ...commandNames.map(c => `commands/${c}.md`),
    'skills/plan-product/assets/templates/development-plan.md',
    'skills/plan-product/assets/templates/glossary.md',
    'skills/plan-product/assets/templates/features.md',
    'skills/plan-product/assets/templates/concept.md',
    'evals/README.md',
    'evals/LATEST.md',
    'evals/scenarios/product-planning/README.md',
    'evals/scenarios/product-planning/cases.json',
    'evals/waza/skills/plan-product/eval.yaml',
    ...readdirSync(path.join(root, 'evals/waza/skills/plan-product/tasks'))
      .filter(f => f.endsWith('.yaml'))
      .sort()
      .map(f => `evals/waza/skills/plan-product/tasks/${f}`),
  ];
  const noRetiredCodeMapFiles = new Set([
    'README.md',
    'skills/plan-product/SKILL.md',
    'skills/plan-product/references/guide-configuration-and-paths.md',
    ...workflowNames.map(w => `skills/plan-product/references/workflow-${w}.md`),
    ...commandNames.map(c => `commands/${c}.md`),
    'skills/plan-product/assets/templates/development-plan.md',
    'skills/plan-product/assets/templates/glossary.md',
    'skills/plan-product/assets/templates/features.md',
    'skills/plan-product/assets/templates/concept.md',
    'evals/scenarios/product-planning/README.md',
    'evals/scenarios/product-planning/cases.json',
  ]);
  for (const rel of activeFiles) {
    const content = readFileSync(path.join(root, rel), 'utf8');
    assert.doesNotMatch(content, /\bce-plan\b|compound-engineering/i, `${rel} must not reference retired Compound Engineering`);
    if (noRetiredCodeMapFiles.has(rel)) {
      assert.doesNotMatch(
        content,
        /docs\/code-map\/codegraph\.db/,
        `${rel} must not require retired docs/code-map/codegraph.db; use ephemeral .temp/codegraph/ via codegraph_explore`
      );
    }
    assert.doesNotMatch(content, /\btargetRoot\b|<target-repo>|<project-root>/, `${rel} must use repo_root instead of retired root names`);
  }
  const devPlanWorkflow = readFileSync(path.join(root, 'skills/plan-product/references/workflow-development-plan.md'), 'utf8');
  assert.ok(devPlanWorkflow.includes('.temp/codegraph/'), 'development-plan workflow must reference ephemeral .temp/codegraph/');
  assert.ok(devPlanWorkflow.includes('codegraph_explore'), 'development-plan workflow must reference codegraph_explore');
});

test('material feature and use-case writes offer a non-blocking development plan handoff', () => {
  for (const workflowName of ['feature', 'use-case']) {
    const workflow = readFileSync(path.join(root, `skills/plan-product/references/workflow-${workflowName}.md`), 'utf8');
    assert.ok(workflow.includes('### 4. Optional Development Plan Handoff'), workflowName);
    assert.ok(workflow.includes('Would you like to update the development plan now?'), workflowName);
    assert.ok(workflow.includes('Would you like to create the development plan now?'), workflowName);
    assert.ok(workflow.includes('If the user says yes, load `references/workflow-development-plan.md` in the same conversation.'), workflowName);
    assert.ok(workflow.includes('Do not treat development plan work as a blocking condition'), workflowName);
    assert.ok(workflow.includes('Do not ask after a read-only review, an unchanged write, or a cancelled update.'), workflowName);
  }
});

function validateSchema(value, schema, label) {
  if (schema.oneOf) {
    const matched = schema.oneOf.some(branch => {
      try {
        validateSchema(value, branch, label);
        return true;
      } catch {
        return false;
      }
    });
    assert.ok(matched, `${label} must match oneOf`);
    return;
  }
  if (schema.const !== undefined) assert.equal(value, schema.const, label);
  if (schema.type === 'object') {
    assert.ok(value && typeof value === 'object' && !Array.isArray(value), label);
    for (const key of schema.required || []) assert.ok(key in value, `${label}.${key}`);
    for (const [key, child] of Object.entries(value)) {
      const rule = schema.properties?.[key];
      if (rule) validateSchema(child, rule, `${label}.${key}`);
      else if (schema.additionalProperties === false) assert.fail(`${label}.${key} is unexpected`);
      else if (typeof schema.additionalProperties === 'object') validateSchema(child, schema.additionalProperties, `${label}.${key}`);
    }
  } else if (schema.type === 'string') {
    assert.equal(typeof value, 'string', label);
    if (schema.minLength !== undefined) assert.ok(value.length >= schema.minLength, `${label}.minLength`);
  } else if (schema.type === 'integer') assert.ok(Number.isInteger(value), label);
  else if (schema.type === 'boolean') assert.equal(typeof value, 'boolean', label);
  else if (schema.type === 'null') assert.equal(value, null, label);
}

test('opt-in writeConfig initialization satisfies the bundled schema and every template resolves', t => {
  const target = mkdtempSync(path.join(os.tmpdir(), 'planning-schema-test-'));
  t.after(() => rmSync(target, { recursive: true, force: true }));
  initialize(target, { userHome: null, writeConfig: true });
  const config = JSON.parse(readFileSync(path.join(target, '.nyssa-ai/plan-product/config.json'), 'utf8'));
  validateSchema(config, json('skills/plan-product/assets/schema.json'), 'config');
  for (const [key, value] of Object.entries(config.paths)) {
    assert.equal(path.isAbsolute(value), false, key);
    if (key.endsWith('Template') || key === 'configSchema') {
      assert.ok(existsSync(path.join(target, value)), key);
    }
  }
});

test('all Model v2 content rubrics are locked in baseline.json and remain byte-equivalent', () => {
  const cases = json('evals/scenarios/product-planning/cases.json');
  const baseline = json('evals/scenarios/product-planning/baseline.json');
  assert.equal(baseline.modelVersion, 2);
  assert.deepEqual(Object.keys(baseline.scenarioSha256).sort(), cases.content.map(row => row.id).sort());
  for (const [id, expected] of Object.entries(baseline.scenarioSha256)) {
    const row = cases.content.find(r => r.id === id);
    assert.ok(row, id);
    const digest = createHash('sha256').update(JSON.stringify(row)).digest('hex');
    assert.equal(digest, expected, id);
  }
});

test('evaluation preparation packages all root plugin/harness-adapter files and all 48 routing + 14 content scenarios', t => {
  const temp = mkdtempSync(path.join(os.tmpdir(), 'planning-eval-test-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const target = path.join(temp, 'prepared');
  execFileSync(process.execPath, [path.join(root, 'evals/scenarios/product-planning/prepare.mjs'), root, target]);
  assert.equal(readdirSync(path.join(target, 'routing')).length, 48);
  assert.equal(readdirSync(path.join(target, 'content')).length, 14);
  for (const expectedRel of [
    'skills/plan-product/SKILL.md',
    'src/init/init.mjs',
    'scripts/assemble.mjs',
    'commands/plan-product.md',
    'harness-adapters/hermes/plugin.py',
    '.claude-plugin/plugin.json',
    '.codex-plugin/plugin.json',
    '.cursor-plugin/plugin.json',
    '.tessl-plugin/plugin.json',
    'gemini-extension.json',
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    'package.json',
    'package-lock.json',
    'plugin.json',
  ]) {
    assert.ok(existsSync(path.join(target, expectedRel)), `Expected staged ${expectedRel}`);
  }
  for (const row of json('evals/scenarios/product-planning/cases.json').content) {
    const folder = path.join(target, 'content', row.id);
    const criteria = JSON.parse(readFileSync(path.join(folder, 'criteria.json'), 'utf8'));
    assert.equal(criteria.checklist.reduce((sum, c) => sum + c.max_score, 0), 100);
    if (row.files) {
      const scenario = JSON.parse(readFileSync(path.join(folder, 'scenario.json'), 'utf8'));
      assert.equal(scenario.fixtures.project.installPath, '.');
      for (const [file, content] of Object.entries(row.files)) {
        assert.equal(readFileSync(path.join(folder, 'fixture', file), 'utf8'), content);
      }
    }
  }
  assert.throws(() => execFileSync(process.execPath, [path.join(root, 'evals/scenarios/product-planning/prepare.mjs'), root, target], { stdio: 'pipe' }));
});

test('release package ships Scale A src/ runtime and initializes without dependencies', t => {
  const npm = process.env.npm_execpath;
  assert.ok(npm, 'Run the suite with npm test so the installed npm CLI is available');
  const temp = mkdtempSync(path.join(os.tmpdir(), 'planning-package-test-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const output = JSON.parse(execFileSync(process.execPath, [npm, 'pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' }));
  const pack = Array.isArray(output) ? output[0] : output['plan-product'];
  const files = pack.files.map(row => row.path).sort();

  assert.deepEqual(files.filter(file => file.startsWith('scripts/')), ['scripts/assemble.mjs']);
  assert.deepEqual(
    files.filter(file => file.startsWith('harness-adapters/')),
    ['harness-adapters/hermes/plugin.py']
  );
  assert.deepEqual(
    files.filter(file => file.startsWith('src/')),
    [
      'src/init/init.mjs',
      'src/init/repo-paths.mjs',
      'src/migration/migrate.mjs',
      'src/validation/validate-docs.mjs',
      'src/validation/validate.mjs',
    ]
  );
  assert.deepEqual(
    files.filter(file => file.startsWith('skills/plan-product/scripts/')),
    [
      'skills/plan-product/scripts/init/init.mjs',
      'skills/plan-product/scripts/init/repo-paths.mjs',
      'skills/plan-product/scripts/migration/migrate.mjs',
      'skills/plan-product/scripts/validation/validate-docs.mjs',
    ]
  );
  assert.deepEqual(
    files.filter(file => file.startsWith('skills/plan-product/references/')),
    ['skills/plan-product/references/guide-configuration-and-paths.md', ...workflowNames.map(w => `skills/plan-product/references/workflow-${w}.md`)].sort()
  );
  assert.deepEqual(files.filter(file => file.startsWith('skills/plan-product/workflows/')), []);
  assert.ok(files.includes('skills/plan-product/SKILL.md'));
  assert.ok(files.includes('skills/plan-product/assets/config.json'));
  assert.ok(files.includes('skills/plan-product/assets/schema.json'));
  assert.ok(files.includes('skills/plan-product/assets/templates/glossary.md'));
  assert.ok(files.includes('skills/plan-product/assets/templates/development-plan.md'));
  assert.deepEqual(files.filter(file => file.startsWith('commands/')), commandNames.map(name => `commands/${name}.md`));
  assert.equal(
    files.some(file => file.startsWith('test/') || file.startsWith('evals/') || file.startsWith('docs/') || file.startsWith('.temp/') || file.startsWith('.nyssa-ai/')),
    false
  );

  const installed = path.join(temp, 'installed');
  for (const file of files) {
    const target = path.join(installed, file);
    mkdirSync(path.dirname(target), { recursive: true });
    cpSync(path.join(root, file), target);
  }
  const project = path.join(temp, 'project');
  mkdirSync(project);
  execFileSync(process.execPath, [path.join(installed, 'src/init/init.mjs')], { cwd: project });
  assert.equal(existsSync(path.join(project, '.nyssa-ai')), false);
  assert.ok(existsSync(path.join(project, 'docs/GLOSSARY.md')));
  execFileSync(process.execPath, [path.join(installed, 'src/validation/validate-docs.mjs'), project]);

  // Tessl-style skills-only bundle (zero top-level src/ present) runs init, migrate, and validate-docs cleanly
  const tesslOnly = path.join(temp, 'tessl-only');
  cpSync(path.join(installed, 'skills'), path.join(tesslOnly, 'skills'), { recursive: true });
  const tesslProject = path.join(temp, 'tessl-project');
  mkdirSync(tesslProject);
  execFileSync(process.execPath, [path.join(tesslOnly, 'skills/plan-product/scripts/init/init.mjs'), tesslProject]);
  assert.equal(existsSync(path.join(tesslProject, '.nyssa-ai')), false);
  assert.ok(existsSync(path.join(tesslProject, 'docs/GLOSSARY.md')));
  execFileSync(process.execPath, [path.join(tesslOnly, 'skills/plan-product/scripts/validation/validate-docs.mjs'), tesslProject]);
});

test('assemble CLI stages and checks portable, antigravity, and hermes bundles via --output-dir', t => {
  const sandbox = mkdtempSync(path.join(os.tmpdir(), 'planning-assemble-cli-'));
  t.after(() => rmSync(sandbox, { recursive: true, force: true }));
  const assembleScript = path.join(root, 'scripts/assemble.mjs');
  const outDir = path.join(sandbox, 'dist');

  execFileSync(process.execPath, [assembleScript, 'write', '--output-dir', outDir], { cwd: root });
  execFileSync(process.execPath, [assembleScript, 'check', '--output-dir', outDir], { cwd: root });

  assert.deepEqual(readdirSync(outDir).sort(), ['antigravity', 'hermes', 'portable']);
  for (const name of commandNames) {
    assert.ok(
      existsSync(path.join(outDir, `antigravity/skills/plan-product-cmd-${name}/SKILL.md`)),
      `Expected converted command skill plan-product-cmd-${name}`
    );
  }
  assert.ok(existsSync(path.join(outDir, 'hermes/plugin.yaml')));
  assert.ok(existsSync(path.join(outDir, 'hermes/__init__.py')));
  assert.ok(existsSync(path.join(outDir, 'portable/plugin.json')));

  const linkPath = path.join(sandbox, 'link-dist');
  symlinkSync(outDir, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() =>
    execFileSync(process.execPath, [assembleScript, 'check', '--output-dir', linkPath], {
      cwd: root,
      stdio: 'pipe',
    })
  );
  assert.throws(() =>
    execFileSync(process.execPath, [assembleScript, 'write', '--output-dir', root], {
      cwd: root,
      stdio: 'pipe',
    })
  );
});

test('product-planning repository itself passes full validate() checks', () => {
  assert.doesNotThrow(() => validateRepo(root));
});

test('evals/matrix.json and evals/LATEST.md stay synchronized with Candidate SHA-256 via evals/report.mjs', () => {
  const matrix = json('evals/matrix.json');
  const rootManifest = json('plugin.json');
  assert.equal(matrix.schema, 1);
  assert.equal(matrix.suite_revision, rootManifest.version);
  assert.deepEqual(
    matrix.rows.map(r => [r.harness, r.required]),
    [
      ['Codex', true],
      ['Claude Code', true],
      ['Claude Cowork', true],
      ['Antigravity CLI', true],
      ['Antigravity 2.0', true],
      ['Antigravity IDE', true],
      ['Hermes Agent', true],
      ['OpenClaw', true],
      ['Cursor', false],
      ['Grok Bot', false],
      ['Muse', false],
    ]
  );

  const hashOut = execFileSync(process.execPath, [path.join(root, 'evals/report.mjs'), 'hash'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  assert.match(hashOut, /^[0-9a-f]{64}$/);
  const checkOut = execFileSync(process.execPath, [path.join(root, 'evals/report.mjs'), 'check'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  assert.match(checkOut, /^Report consistent;/);
  const latest = readFileSync(path.join(root, 'evals/LATEST.md'), 'utf8');
  assert.ok(latest.includes(`Candidate SHA-256: \`${hashOut}\`. Suite revision: \`${rootManifest.version}\`.`));
});
