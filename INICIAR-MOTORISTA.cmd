@echo off
setlocal
pushd "%~dp0"
node conferir-projeto.cjs
if errorlevel 1 goto done
if not exist "node_modules\expo\bin\cli" (
  call npm ci
  if errorlevel 1 goto done
)
echo MOTORISTA - Expo Go - porta 8082
echo Leia o novo QR desta janela. Mantenha computador e telefone na mesma rede Wi-Fi.
call npm run start:clean
:done
popd
pause
