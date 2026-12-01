const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const services = {
  "resident-support": {
    entry: "services/resident-support/index.tsx",
    tests: ["services/resident-support/index.test.tsx"],
  },
  permits: {
    entry: "services/permits/index.tsx",
    tests: ["services/permits/index.test.tsx"],
  },
  "community-services": {
    entry: "services/community-services/index.tsx",
    tests: [
      "services/community-services/index.test.tsx",
      "services/community-services/form.test.tsx",
    ],
  },
};

function getService() {
  const serviceName = process.argv[2];
  if (!serviceName || !Object.hasOwn(services, serviceName)) {
    console.error(
      `Usage: pnpm service:prepare <${Object.keys(services).join("|")}>`,
    );
    process.exitCode = 2;
    return undefined;
  }
  return { name: serviceName, ...services[serviceName] };
}

function checkServiceTypes(entry) {
  const configPath = path.join(root, "tsconfig.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) {
    throw new Error(
      ts.flattenDiagnosticMessageText(config.error.messageText, "\n"),
    );
  }
  const parsed = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    root,
    undefined,
    configPath,
  );
  const program = ts.createProgram({
    rootNames: [path.join(root, entry)],
    options: { ...parsed.options, noEmit: true },
  });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length > 0) {
    console.error(
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCurrentDirectory: ts.sys.getCurrentDirectory,
        getCanonicalFileName: (fileName) => fileName,
        getNewLine: () => ts.sys.newLine,
      }),
    );
    return false;
  }
  console.log(`Service dependency type-check passed: ${entry}`);
  return true;
}

function runServiceTests(testFiles) {
  const result = spawnSync(
    "pnpm",
    ["exec", "vitest", "run", ...testFiles, "--maxWorkers=1"],
    {
      cwd: root,
      stdio: "inherit",
      shell: process.platform === "win32",
    },
  );
  if (result.error) throw result.error;
  return result.status === 0;
}

function absoluteSpecifier(relativePath) {
  return path.join(root, relativePath).replaceAll("\\", "/");
}

async function buildService(service) {
  const [{ build }, reactModule] = await Promise.all([
    import("vite"),
    import("@vitejs/plugin-react"),
  ]);
  const entryPath = path.join(root, service.entry);
  const outputDirectory = path.join(
    root,
    "build",
    "service-previews",
    service.name,
  );
  const aliases = [
    ["@civicnest/design-tokens", "packages/design-tokens/index.ts"],
    ["@civicnest/ui", "packages/ui/index.tsx"],
    ["@civicnest/utils", "packages/utils/index.ts"],
  ].map(([name, file]) => ({
    find: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
    replacement: absoluteSpecifier(file),
  }));

  await build({
    configFile: false,
    root,
    plugins: [
      reactModule.default(),
      {
        name: "civicnest-service-release-styles",
        enforce: "pre",
        transform(code, id) {
          if (path.resolve(id.split("?")[0]) !== entryPath) return null;
          return `import ${JSON.stringify(absoluteSpecifier("src/styles.css"))};\n${code}`;
        },
      },
    ],
    resolve: { alias: aliases },
    build: {
      outDir: outputDirectory,
      emptyOutDir: true,
      lib: {
        entry: entryPath,
        formats: ["es"],
        fileName: () => `${service.name}.js`,
        cssFileName: `${service.name}`,
      },
      rollupOptions: {
        external: ["react", "react-dom", "react/jsx-runtime"],
      },
    },
  });

  const files = fs.readdirSync(outputDirectory).sort();
  if (
    !files.includes(`${service.name}.js`) ||
    !files.includes(`${service.name}.css`)
  ) {
    throw new Error(
      `Expected the isolated JavaScript and CSS artifacts in ${outputDirectory}.`,
    );
  }
  console.log(
    `Prepared ${service.name} only: ${files.join(", ")} (React remains a host peer dependency).`,
  );
}

async function main() {
  const service = getService();
  if (!service) return;
  if (!checkServiceTypes(service.entry)) {
    process.exitCode = 1;
    return;
  }
  if (!runServiceTests(service.tests)) {
    process.exitCode = 1;
    return;
  }
  await buildService(service);
}

main().catch((error) => {
  console.error("Service preparation failed:", error);
  process.exitCode = 1;
});
