import subprocess
import sys
import os

def run_backend_tests():
    print("Запуск тестов бэка")
    
    os.chdir("../backend")
    result = subprocess.run(
        [sys.executable, "manage.py", "test"],
        capture_output=True,
        text=True
    )
    print(result.stdout)
    if result.stderr:
        print("Ошибки:", result.stderr)
    
    return result.returncode == 0

def run_frontend_tests():
    print("Запуск тестов фронта")
    
    os.chdir("../frontend")
    result = subprocess.run(
        ["npm", "run", "test", "--", "--run"],
        capture_output=True,
        text=True
    )
    print(result.stdout)
    if result.stderr:
        print("Ошибки:", result.stderr)
    
    return result.returncode == 0

if __name__ == "__main__":
    backend_ok = run_backend_tests()
    frontend_ok = run_frontend_tests()
    
    print("ИТОГИ ТЕСТИРОВАНИЯ")
    print(f"Бэкенд тесты: {'ПРОЙДЕНЫ' if backend_ok else 'НЕ ПРОЙДЕНЫ'}")
    print(f"Фронтенд тесты: {'ПРОЙДЕНЫ' if frontend_ok else 'НЕ ПРОЙДЕНЫ'}")
    
    sys.exit(0 if (backend_ok and frontend_ok) else 1)