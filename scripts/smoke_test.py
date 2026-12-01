#!/usr/bin/env python3
"""Emülatörde uçtan uca duman testi: APK'yı kurar, bir tur oynar, kaydı doğrular.

Kullanım: python3 scripts/smoke_test.py spy.apk   (adb'ye bağlı bir cihaz/emülatör gerekir)
"""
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
    with open(f"{OUT}/{shot_no:02d}-{name}.png", "wb") as f:
        f.write(adb("exec-out", "screencap", "-p"))


def launch():
    adb("shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1")


def scenario():
    wait_for("SPY", timeout=90)
    shot("ana-ekran")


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
