#!/usr/bin/env python3
"""Emülatörde uçtan uca duman testi: APK'yı kurar, bir tur oynar, kaydı doğrular.

Kullanım: python3 scripts/smoke_test.py spy.apk [--print-screens]
(adb'ye bağlı bir cihaz/emülatör gerekir)
"""
import base64
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PKG = "com.spy"
OUT = "smoke-out"
shot_no = 0


def adb(*args, check=True, timeout=120):
    r = subprocess.run(["adb", *args], capture_output=True, timeout=timeout)
    if check and r.returncode != 0:
        raise RuntimeError(f"adb {' '.join(args)} -> {r.stderr.decode(errors='replace')}")
    return r.stdout


def dump():
    """Ekrandaki düğümleri (metin, açıklama, sınırlar, etkin mi) döndürür."""
    for _ in range(5):
        raw = adb("exec-out", "uiautomator", "dump", "/dev/tty", check=False).decode(errors="replace")
        m = re.search(r"<\?xml.*</hierarchy>", raw, re.S)
        if m:
            nodes = []
            for n in ET.fromstring(m.group(0)).iter("node"):
                b = re.match(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", n.get("bounds", ""))
                if not b:
                    continue
                x1, y1, x2, y2 = map(int, b.groups())
                nodes.append(
                    {
                        "text": n.get("text", ""),
                        "desc": n.get("content-desc", ""),
                        "enabled": n.get("enabled") == "true",
                        "center": ((x1 + x2) // 2, (y1 + y2) // 2),
                    }
                )
            return nodes
        time.sleep(1)
    raise RuntimeError("uiautomator dump alınamadı")


def texts():
    return [n["text"] or n["desc"] for n in dump() if n["text"] or n["desc"]]


def find(label, exact=True):
    for n in dump():
        for v in (n["text"], n["desc"]):
            if (v == label) if exact else (label in v):
                return n
    return None


def wait_for(label, timeout=40, exact=True):
    end = time.time() + timeout
    while time.time() < end:
        n = find(label, exact)
        if n:
            return n
        time.sleep(1)
    raise AssertionError(f"'{label}' ekranda bulunamadı. Görünenler: {texts()}")


def tap(label, timeout=40, exact=True):
    n = wait_for(label, timeout, exact)
    adb("shell", "input", "tap", str(n["center"][0]), str(n["center"][1]))
    time.sleep(0.8)


def shot(name):
    global shot_no
    shot_no += 1
    os.makedirs(OUT, exist_ok=True)
    png = adb("exec-out", "screencap", "-p")
    with open(f"{OUT}/{shot_no:02d}-{name}.png", "wb") as f:
        f.write(png)
    if "--print-screens" in sys.argv:
        # Eserleri indiremeyen ortamlar için: ekran görüntüsünü günlüğe base64 olarak yaz.
        data = base64.b64encode(png).decode()
        print(f"SHOT-BEGIN {shot_no:02d}-{name}")
        for i in range(0, len(data), 8000):
            print("SHOT-DATA " + data[i : i + 8000])
        print("SHOT-END", flush=True)


def launch():
    adb("shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1")


def count(label):
    return sum(1 for n in dump() if n["text"] == label or n["desc"] == label)


def scenario():
    # 1) Kurulum ekranı: ilk oyuncuya isim yaz.
    wait_for("SPY", timeout=120)
    shot("kurulum")
    tap("1. oyuncunun adı")
    adb("shell", "input", "text", "Ali")
    adb("shell", "input", "keyevent", "66")  # Enter: klavyeyi kapatır
    time.sleep(2)
    names = ["Ali", "Oyuncu 2", "Oyuncu 3", "Oyuncu 4", "Oyuncu 5"]

    # Geri sayım her saniye ekranı değiştirdiği için uiautomator "boşta" anı yakalayamaz;
    # testte süreyi "Süresiz"e çek. (Ayar, kaydırınca görünen bölümde.)
    w, h = map(int, re.search(r"(\d+)x(\d+)", adb("shell", "wm", "size").decode()).groups())
    minus = None
    for _ in range(6):
        minus = find("Tur süresi azalt")
        if minus:
            break
        adb("shell", "input", "swipe", str(w // 2), str(h * 6 // 10), str(w // 2), str(h * 3 // 10), "400")
        time.sleep(1.5)
    assert minus, f"Tur süresi ayarı bulunamadı: {texts()}"
    for _ in range(8):
        adb("shell", "input", "tap", str(minus["center"][0]), str(minus["center"][1]))
        time.sleep(0.4)
    wait_for("Süresiz")
    shot("ayarlar")

    # 2) Herkes rolüne bir kez bakar.
    tap("OYUNU BAŞLAT")
    wait_for("Rolüne bak")
    shot("isimler")
    spies = []
    location = None
    for name in names:
        tap(name)
        tap("Rolümü göster")
        wait_for("Gördüm, gizle")
        seen = texts()
        if "CASUSSUN" in seen:
            spies.append(name)
            shot("rol-casus")
        else:
            here = seen[seen.index("GİZLİ KELİME") + 1]
            assert location in (None, here), f"Oyuncular farklı kelime gördü: {location} / {here}"
            if location is None:
                shot("rol-oyuncu")
            location = here
        tap("Gördüm, gizle")
    assert len(spies) == 1, f"1 casus bekleniyordu: {spies}"
    wait_for("Herkes rolünü gördü")
    # Bakılmış bir isme tekrar dokunmak hiçbir şey açmamalı.
    tap(names[0])
    assert find("Rolümü göster") is None, "Bakılmış isim ikinci kez açılabildi"

    # 3) Tur, sonuç ve puan tablosu.
    tap("Turu başlat")
    wait_for("TUR SÜRÜYOR")
    shot("tur")
    tap("Turu bitir ve casusu açıkla")
    tap("Açıkla")
    wait_for("TUR BİTTİ")
    shot("sonuc")
    seen = texts()
    assert location in seen and spies[0] in seen, f"Sonuç ekranı tutarsız: {seen}"
    tap("Casus kazandı")
    wait_for("Puan tablosu")
    wait_for("+1")
    shot("puanlar")

    # 4) Uygulama kapatılıp açılınca isimler ve puanlar yerinde olmalı.
    time.sleep(2)
    adb("shell", "am", "force-stop", PKG)
    launch()
    wait_for("SPY", timeout=120)
    wait_for("Ali")
    tap("Puanlar")
    wait_for("OYUNCU")
    shot("puanlar-yeniden-acilis")
    zeros = count("0")
    assert zeros == 4, f"Puanlar kalıcı değil (0 puanlı oyuncu sayısı: {zeros}): {texts()}"


def main():
    apk = sys.argv[1]
    adb("install", "-r", apk, timeout=300)
    adb("logcat", "-c", check=False)
    launch()
    try:
        scenario()
    except Exception as e:  # noqa: BLE001
        try:
            shot("HATA")
        except Exception:  # noqa: BLE001
            pass
        log = adb("logcat", "-d", "-t", "400", check=False).decode(errors="replace")
        crash = "\n".join(l for l in log.splitlines() if re.search(r"FATAL|AndroidRuntime|ReactNativeJS|SoLoader", l))[-3000:]
        msg = f"{e}\n{crash}".replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
        print(f"::error title=Duman testi::{msg}")
        print(log[-20000:])
        sys.exit(1)
    print("Duman testi başarılı.")


if __name__ == "__main__":
    main()
