// Escolhe o Python do venv da pasta backend/, no Windows ou no Linux/macOS.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const windows = process.platform === 'win32'
const locais = windows
  ? [
    path.join(raiz, 'runtime', 'win-x64', 'python', 'python.exe'),
    path.join(raiz, 'backend', '.venv', 'Scripts', 'python.exe'),
  ]
  : [
    path.join(raiz, 'backend', '.venv', 'bin', 'python'),
    path.join(raiz, 'backend', '.venv', 'bin', 'python3'),
  ]

const python = locais.find(caminho => existsSync(caminho))
  || (windows ? 'python' : 'python3')

const filho = spawn(python, process.argv.slice(2), {
  cwd: raiz,
  stdio: 'inherit',
  shell: false,
})
filho.on('exit', codigo => process.exit(codigo ?? 1))
filho.on('error', erro => {
  console.error(`Não achei o Python (${python}): ${erro.message}`)
  process.exit(1)
})
