"""
Master Verification Suite Runner for DeepStream Ecosystem (All 5 Languages / 8 Suites).
Executes real tests across Python (Flask, Features, BDD, SDK, Django), Node.js,
JavaScript SDK, Go API, Rust (tract-onnx), Next.js TypeScript, and Flutter.
"""

import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
HOME = os.path.expanduser("~")
VENV_PY = os.path.join(ROOT, ".venv", "Scripts", "python.exe")
PY = VENV_PY if os.path.exists(VENV_PY) else sys.executable


def _build_env() -> dict:
    env = os.environ.copy()
    extra_paths = []
    if os.name == "nt":
        local_go = os.path.join(HOME, ".local", "go", "bin")
        local_mingw = os.path.join(HOME, ".local", "llvm-mingw-20261215-ucrt-x86_64", "bin")
        if os.path.isdir(local_go):
            extra_paths.append(local_go)
        if os.path.isdir(local_mingw):
            extra_paths.append(local_mingw)
            env["CC"] = os.path.join(local_mingw, "clang.exe")
        env["CARGO_TARGET_DIR"] = os.path.join(HOME, ".cargo_targets", "deepstream-gnullvm")
    if extra_paths:
        env["PATH"] = os.pathsep.join(extra_paths + [env.get("PATH", "")])
    return env


def run_step(name: str, cmd: str, cwd: str, env: dict) -> bool:
    print("==================================================")
    print(f"[RUNNING]: {name}")
    print(f"   Command: {cmd} (cwd={cwd})")
    print("==================================================")
    try:
        res = subprocess.run(cmd, shell=True, cwd=cwd, env=env, check=True, capture_output=True, text=True)
        print(f"[SUCCESS]: {name}")
        out = res.stdout.strip()
        if out:
            lines = out.splitlines()
            print("\n".join(lines[-8:]))
        return True
    except subprocess.CalledProcessError as e:
        print(f"[FAILED]: {name} (Exit Code: {e.returncode})")
        if e.stderr.strip():
            print(e.stderr.strip()[-600:])
        elif e.stdout.strip():
            print(e.stdout.strip()[-600:])
        return False


def main():
    print("\n--- DeepStream Master Verification Suite (8 Polyglot Suites) ---\n")
    env = _build_env()
    cargo_cmd = "cargo +stable-x86_64-pc-windows-gnullvm test" if os.name == "nt" else "cargo test"
    steps = [
        ("Pytest (Flask API + Features + BDD + Python SDK)", f'"{PY}" -m pytest api_flask/tests features/tests tests/bdd sdks/python -v', ROOT),
        ("Django Squad Admin Tests", f'"{PY}" admin_django/manage.py test squad_admin', ROOT),
        ("Express api_node Tests", "node --test", os.path.join(ROOT, "api_node")),
        ("JavaScript SDK Tests", "node --test", os.path.join(ROOT, "sdks", "javascript")),
        ("Go API Vet & Tests", "go vet ./... && go test ./...", os.path.join(ROOT, "api")),
        ("Rust Inference Cargo Tests (ONNX)", cargo_cmd, os.path.join(ROOT, "inference")),
        ("Next.js TypeScript Typecheck", "node node_modules/typescript/bin/tsc --noEmit", os.path.join(ROOT, "web")),
        ("Flutter Mobile Tests", "flutter test", os.path.join(ROOT, "mobile")),
    ]

    passed = 0
    for name, cmd, cwd in steps:
        if run_step(name, cmd, cwd, env):
            passed += 1
        print()

    total = len(steps)
    print("==================================================")
    print(f"SUMMARY VERIFICATION RESULTS: {passed}/{total} Passed")
    print("==================================================")
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()
