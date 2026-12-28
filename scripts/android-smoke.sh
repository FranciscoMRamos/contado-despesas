#!/usr/bin/env bash
# Teste no emulador: abre a app, regista uma despesa, confirma que ela sobrevive a
# fechar a app, coloca o widget e abre o microfone a partir dele. Guarda capturas em smoke/.
set -euo pipefail
APK=$1
PKG=pt.contado.app
mkdir -p smoke
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
dump() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true; adb exec-out cat /sdcard/ui.xml 2>/dev/null || true; }
# Centro do primeiro elemento cujo texto ou descrição contém $1.
find_xy() {
  dump | python3 -c '
import re, sys
want = sys.argv[1]
for node in re.findall(r"<node [^>]*>", sys.stdin.read()):
    a = dict(re.findall(r"([\w-]+)=\"([^\"]*)\"", node))
    if want in a.get("text", "") or want in a.get("content-desc", ""):
        x1, y1, x2, y2 = map(int, re.findall(r"\d+", a["bounds"]))
        if x2 > x1 and y2 > y1:
            print((x1 + x2) // 2, (y1 + y2) // 2)
            break
' "$1"
}
wait_for() {
  for _ in $(seq 25); do
    xy=$(find_xy "$1"); [ -n "$xy" ] && return 0
    # O aviso de que o ecrã inicial do Android não responde ainda pode aparecer por cima; não é da Contado.
    if [ -n "$(find_xy "Pixel Launcher isn")" ]; then xy=$(find_xy "Wait"); [ -n "$xy" ] && adb shell input tap $xy; fi
    sleep 1
  done
  echo "FALHOU: não apareceu \"$1\""; shot "falha"; adb logcat -d | grep -E "$PKG|Capacitor|FATAL" | tail -40; exit 1
}
tap() { wait_for "$1"; adb shell input tap $xy; sleep 1; }

# Num emulador lento, o ecrã inicial do Android pode mostrar "não responde" por cima da app.
# Os avisos ficam escondidos; no fim procuram-se no registo as falhas e bloqueios da Contado.
adb shell settings put global hide_error_dialogs 1
adb install -r "$APK"
adb shell am start -W -n $PKG/.MainActivity
wait_for "Record an expense in seconds"; shot 0-tutorial
tap "Record an expense in seconds"; wait_for "Or say it out loud"; tap "Skip"; echo "OK: o tutorial avança com um toque e salta-se na segunda dica"
wait_for "Record your first expense"; shot 1-inicio

adb shell am start -W -a android.intent.action.VIEW -d contado://adicionar -n $PKG/.MainActivity
wait_for "New expense"; sleep 1
adb shell input text "12.50"; sleep 1
shot 2-adicionar
tap "Description"  # tocar na etiqueta põe o cursor no campo
adb shell input text "Dinner"; sleep 1
adb shell input keyevent KEYCODE_ENTER
wait_for "12,50"; shot 3-guardada

adb shell am force-stop $PKG
adb shell am start -W -n $PKG/.MainActivity
wait_for "1 recorded in total"; shot 4-persistiu
[ -z "$(find_xy "Skip")" ] || { echo "FALHOU: o tutorial voltou a aparecer"; exit 1; }
echo "OK: a despesa sobreviveu a fechar a app"

adb shell run-as $PKG true 2>/dev/null || true
adb root >/dev/null 2>&1 && sleep 3 && adb wait-for-device
adb shell "ls -la /data/data/$PKG/files" | grep contado-snapshot && echo "OK: cópia de recuperação criada"

tap "Settings"; adb shell input swipe 500 1500 500 700 300; sleep 1
tap "Add to home screen"; sleep 2; shot 5-pedir-widget
for label in "Add to home screen" "Add automatically" "Add to Home screen" "ADD AUTOMATICALLY"; do
  xy=$(find_xy "$label"); [ -n "$xy" ] && adb shell input tap $xy && break
done
sleep 2; adb shell input keyevent KEYCODE_HOME; sleep 2; shot 6-widget
wait_for "12,50"; echo "OK: o widget mostra o total do mês"
adb shell pm grant $PKG android.permission.RECORD_AUDIO
tap "Speak"; sleep 2; shot 7-voz-pelo-widget
wait_for "Add by voice"; echo "OK: o widget abre a voz"
# Limites: definir 10 € quando já se gastaram 12,50 € tem de avisar na app e nas notificações.
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS
adb shell am start -W -a android.intent.action.VIEW -d contado://inicio -n $PKG/.MainActivity
tap "Settings"; tap "Monthly limits"; tap "Restaurants"
wait_for "Save"; adb shell input text "10"; sleep 1; shot 8-limite
adb shell input keyevent KEYCODE_ENTER
wait_for "Restaurants: over the limit"; shot 9-aviso-na-app
adb shell cmd statusbar expand-notifications; sleep 2; shot 10-notificacao
tap "Restaurants: over the limit"
wait_for "€2,50 over the limit"; shot 11-estatisticas; echo "OK: a notificação abre as estatísticas da categoria"
# Moedas: registar uma despesa em dólares e ver o valor original ao lado do convertido.
adb shell am start -W -a android.intent.action.VIEW -d contado://adicionar -n $PKG/.MainActivity
wait_for "New expense"; sleep 1
adb shell input text "10"; sleep 1
tap "Currency: Euro"; wait_for "Angolan Kwanza"; shot 12-moedas
tap "US Dollar"; sleep 1
tap "Description"; adb shell input text "Taxi"; sleep 1; shot 13-dolares
adb shell input keyevent KEYCODE_ENTER
wait_for "Spent in"; tap "History"
wait_for "US\$10,00"; shot 14-convertida; echo "OK: despesa noutra moeda"
# Seleção: manter o dedo numa despesa, o botão voltar sai da seleção, e eliminar as duas de uma vez.
wait_for "Taxi"; adb shell input swipe $xy $xy 900; wait_for "Select all"; shot 15-selecao
adb shell input keyevent KEYCODE_BACK; sleep 1; wait_for "Select"; [ -z "$(find_xy "Select all")" ] || { echo "FALHOU: voltar não saiu da seleção"; exit 1; }
tap "Select"; tap "Select all"; tap "Delete"; wait_for "Delete 2 expenses?"; shot 16-confirmar
adb shell input keyevent KEYCODE_BACK; sleep 1; wait_for "Select all"; echo "OK: seleção de várias despesas"
# Só contam as falhas da Contado: o uiautomator, que lê o ecrã, também pode cair e regista-as da mesma forma.
adb logcat -d | grep -E "AndroidRuntime: Process: $PKG|Fatal signal .*$PKG|ANR in $PKG" -A8 && exit 1
echo "TUDO OK"
