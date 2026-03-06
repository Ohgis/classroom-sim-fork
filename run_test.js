const fs = require('fs');
const ts = require('typescript');

const files = {
  '@/types': './src/types.ts',
  './dynamics': './src/lib/generators/dynamics.ts',
  './classroom': './src/lib/generators/classroom.ts'
};

const cache = {};

function compile(path) {
  if (cache[path]) return cache[path];
  let code = fs.readFileSync(path, 'utf8');
  code = code.replace(/import .* from '@\/types';/g, '');
  const result = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS }
  });
  const exports = {};
  const module = { exports };
  const requireMock = (id) => {
    if (files[id]) return compile(files[id]);
    return require(id);
  };
  const fn = new Function('exports', 'require', 'module', result.outputText);
  fn(exports, requireMock, module);
  cache[path] = module.exports;
  return module.exports;
}

try {
  const { generateClassroom } = compile('./src/lib/generators/classroom.ts');
  console.log('Generating 1000 times...');
  for (let i = 0; i < 1000; i++) {
     generateClassroom('標準的なクラス', 30, '小学校', 4);
  }
  console.log('Success 1000 times!');
} catch(e) {
  console.error("ERROR", e);
}
