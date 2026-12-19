#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { execSync } from 'node:child_process';

const HEAT_VERSION = '3.6.0';
const RELEASE_ZIP = ['https:', '', 'github.com', 'nanoA1', 'heat', 'releases', 'latest', 'download', 'Heat-CLI-Windows-v3.1.1.zip'].join('/');

async function main() {
  console.log(`\n🔥 Heat Scaffolder v${HEAT_VERSION}\n`);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  let projectName = process.argv[2];
  if (!projectName) {
    projectName = (await rl.question('Project name (my-heat-app): ')).trim() || 'my-heat-app';
  }

  const templateAns = (await rl.question('Template — [1] Universal (Web + Mobile)  [2] Mobile Only (1): ')).trim();
  const isMobileOnly = templateAns === '2' || process.argv.includes('--mobile');
  rl.close();

  const targetDir = path.resolve(process.cwd(), projectName);
  if (fs.existsSync(targetDir)) {
    console.error(`Directory "${projectName}" already exists.`);
    process.exit(1);
  }

  let hasHeatCli = false;
  try {
    execSync('heat --version', { stdio: 'ignore' });
    hasHeatCli = true;
  } catch {
    hasHeatCli = false;
  }

  if (hasHeatCli) {
    const flag = isMobileOnly ? ' --mobile' : '';
    execSync(`heat create ${projectName}${flag}`, { stdio: 'inherit' });
  } else {
    fs.mkdirSync(path.join(targetDir, 'app/pages'), { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'mobile'), { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'server/api'), { recursive: true });

    fs.writeFileSync(
      path.join(targetDir, 'heat.config.js'),
      `export default {\n  name: "${projectName}",\n  target: "universal",\n  envFiles: [".env", ".realme"],\n  apiPort: 4000,\n  web: { enabled: true, port: 3000, entry: "./app/main.jsx" },\n  mobile: { enabled: true, engine: "expo", entry: "./mobile/App.js" }\n};\n`
    );

    fs.writeFileSync(
      path.join(targetDir, '.realme'),
      `REALME_ENV=local\nREALME_RUNTIME=heat-3.1.1\n`
    );

    fs.writeFileSync(
      path.join(targetDir, 'app/index.html'),
      `<!DOCTYPE html>\n<html>\n<head><title>${projectName}</title></head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/app/main.jsx"></script>\n</body>\n</html>\n`
    );

    fs.writeFileSync(
      path.join(targetDir, 'app/main.jsx'),
      `import { render } from '/@heat/dom.js';\nimport { createSignal } from '/@heat/std.js';\n\nfunction App() {\n  const [count, setCount] = createSignal(0);\n  return (\n    <div>\n      <h1>Welcome to ${projectName}</h1>\n      <button onClick={() => setCount(count() + 1)}>Count: {() => count()}</button>\n    </div>\n  );\n}\n\nrender(App, document.getElementById('root'));\n`
    );

    console.log(`\n⚠️  heat.exe was not detected in PATH.`);
    console.log(`👉 Download Heat CLI v${HEAT_VERSION} here: ${RELEASE_ZIP}\n`);
  }

  console.log(`✅ Created Heat v${HEAT_VERSION} project in ./${projectName}`);
  console.log(`\nNext steps:\n  cd ${projectName}\n  npm run dev\n`);
}

main();
