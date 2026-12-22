#!/usr/bin/env python3
"""Testes dinâmicos de ponta a ponta do companheiro Nebula Pulse (sem aparelho).

Cobrem a classe de erro da 1.1.12 (dex editado na mão -> checksum inválido ->
app não abre) e o frontend Compose: abertura/MainActivity, inventário de
cliques/switches/botões com handlers, recursos referenciados, paridade de
strings com argumentos de formato, watchface sem AOD e WebP lento.

Uso: python3 tests/test_e2e_companion.py
AABs esperados em ~/workspace/your_files/nebula-pulse-v1.1.15/ (pula se ausentes).
"""
import hashlib
import os
import re
import struct
import unittest
import xml.etree.ElementTree as ET
import zipfile
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHONE = os.path.join(ROOT, "phone")
WATCH = os.path.join(ROOT, "app")
AAB_DIR = os.path.expanduser("~/workspace/your_files/nebula-pulse-v1.1.15")
MAIN = os.path.join(
    PHONE, "src/main/java/com/watchstudio/gw7/dynamic/MainActivity.kt")


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def dex_integrity(data):
    """Adler32 (bytes 12+) e SHA-1 (bytes 32+) do cabeçalho dex."""
    adler_ok = struct.unpack("<I", data[8:12])[0] == (
        zlib.adler32(data[12:]) & 0xFFFFFFFF)
    sha_ok = data[12:32] == hashlib.sha1(data[32:]).digest()
    return adler_ok, sha_ok


class TestAberturaDex(unittest.TestCase):
    """Abertura do app: dex íntegro é pré-condição para o ART carregar."""

    def phone_aab(self):
        path = os.path.join(AAB_DIR, "nebula-pulse-phone-v1.1.15.aab")
        if not os.path.exists(path):
            self.skipTest("AAB celular 1.1.15 ainda não gerado")
        return zipfile.ZipFile(path)

    def test_dex_checksums_validos(self):
        z = self.phone_aab()
        dexes = [n for n in z.namelist() if n.endswith(".dex")]
        self.assertTrue(dexes, "sem dex no AAB do celular")
        for name in dexes:
            adler_ok, sha_ok = dex_integrity(z.read(name))
            self.assertTrue(adler_ok, f"{name}: Adler32 inválido (dex editado?)")
            self.assertTrue(sha_ok, f"{name}: SHA-1 inválido (dex editado?)")

    def test_main_activity_no_dex(self):
        z = self.phone_aab()
        blob = b"".join(z.read(n) for n in z.namelist() if n.endswith(".dex"))
        self.assertIn(b"Lcom/watchstudio/gw7/dynamic/MainActivity;", blob)
        self.assertIn(b"v1.1.15 (10023)", blob)

    def test_relogio_sem_dex(self):
        path = os.path.join(AAB_DIR, "nebula-pulse-watch-v1.1.15.aab")
        if not os.path.exists(path):
            self.skipTest("AAB relógio 1.1.15 ainda não gerado")
        names = zipfile.ZipFile(path).namelist()
        self.assertFalse([n for n in names if n.endswith(".dex")])


class TestFrontendCompose(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.src = read(MAIN)

    def test_main_activity_launcher(self):
        manifest = read(os.path.join(PHONE, "src/main/AndroidManifest.xml"))
        self.assertIn(".MainActivity", manifest)
        self.assertIn("android.intent.category.LAUNCHER", manifest)
        self.assertIn("class MainActivity : ComponentActivity()", self.src)
        self.assertIn("setContent {", self.src)

    def test_cliques_e_switches_com_handler(self):
        # Todo clickable/Switch/Button precisa de handler não-vazio.
        for m in re.finditer(r"\.clickable\s*(\([^)]*\))?\s*\{([^}]*)\}", self.src):
            self.assertTrue(m.group(2).strip(), "clickable sem ação")
        switches = re.findall(
            r"Switch\(checked = (\w+), onCheckedChange = \{ (\w+) = it \}\)",
            self.src)
        self.assertEqual(len(switches), 2, f"switches: {switches}")
        for checked, assigned in switches:
            self.assertEqual(checked, assigned)
        buttons = re.findall(r"(?:Outlined)?Button\(\s*\n?\s*onClick = ([^,\)]+)",
                             self.src)
        self.assertGreaterEqual(len(buttons), 3, f"botões: {buttons}")

    def test_sem_aod_no_frontend(self):
        self.assertNotRegex(self.src, r"(?i)\baod\b|Eclipse|useLotus")
        for root, _dirs, files in os.walk(os.path.join(PHONE, "src")):
            for f in files:
                if f.endswith((".kt", ".xml")):
                    text = read(os.path.join(root, f))
                    self.assertNotRegex(
                        text, r"(?i)always-on|useLotusAod|aodStyle",
                        f"resíduo AOD em {f}")

    def test_recursos_referenciados_existem(self):
        strings = {e.get("name") for e in ET.parse(os.path.join(
            PHONE, "src/main/res/values/strings.xml")).getroot()}
        drawables = set()
        for d in os.listdir(os.path.join(PHONE, "src/main/res")):
            if d.startswith("drawable"):
                drawables |= {os.path.splitext(f)[0] for f in os.listdir(
                    os.path.join(PHONE, "src/main/res", d))}
        for kind, name in re.findall(r"R\.(\w+)\.(\w+)", self.src):
            if kind == "string":
                self.assertIn(name, strings, f"R.string.{name} ausente")
            elif kind == "drawable":
                self.assertIn(name, drawables, f"R.drawable.{name} ausente")


class TestStringsDinamico(unittest.TestCase):
    def strings(self, folder):
        path = os.path.join(PHONE, "src/main/res", folder, "strings.xml")
        return {e.get("name"): "".join(e.itertext())
                for e in ET.parse(path).getroot()}

    def test_paridade_e_argumentos(self):
        base = self.strings("values")
        res = os.path.join(PHONE, "src/main/res")
        for folder in sorted(os.listdir(res)):
            if not folder.startswith("values-"):
                continue
            loc = self.strings(folder)
            self.assertEqual(set(loc), set(base), f"{folder} diverge")
            for name, text in base.items():
                args = sorted(re.findall(r"%\d+\$[sd]", text))
                loc_args = sorted(re.findall(r"%\d+\$[sd]", loc[name]))
                self.assertEqual(args, loc_args,
                                 f"{folder}/{name}: argumentos {loc_args} != {args}")


class TestWatchfaceDinamico(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = read(os.path.join(WATCH, "src/main/res/raw/watchface.xml"))

    def test_ambiente_preto_sem_aod(self):
        self.assertNotRegex(self.text, r"(?i)aod|Eclipse|useLotus")
        ambient = re.findall(
            r'<Variant mode="AMBIENT" target="alpha" value="(\d+)"', self.text)
        self.assertTrue(ambient, "sem variantes AMBIENT")
        self.assertTrue(all(v == "0" for v in ambient),
                        f"AMBIENT com alpha != 0: {ambient}")

    def test_icones_png_40px_referenciados_e_no_aab(self):
        # Ícones vetoriais XML não renderizavam no WFF (foto 22/12 07h25);
        # agora são PNG 156x156 exibidos a 40px (definição do Anderson).
        for name in ("icon_heart", "icon_steps", "icon_battery",
                     "icon_battery_low"):
            self.assertIn(f'resource="{name}"', self.text)
            path = os.path.join(WATCH, "src/main/res/drawable-nodpi",
                                name + ".png")
            self.assertTrue(os.path.exists(path), f"{name}.png ausente")
            data = open(path, "rb").read()
            self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n", f"{name} não é PNG")
            w, h = struct.unpack(">II", data[16:24])
            self.assertEqual((w, h), (156, 156), f"{name} {w}x{h}")
        for vet in ("ic_heart_pulse", "ic_steps", "ic_battery"):
            self.assertNotIn(vet, self.text, f"vetor {vet} ainda referenciado")
        self.assertEqual(self.text.count('width="40" height="40"'), 4,
                         "ícones devem exibir a 40px")
        for color in ("FF1744", "76FF03", "FFEA00"):
            self.assertIn(color.lower(), self.text.lower(), f"cor contrastante {color} ausente")
        aab = os.path.join(AAB_DIR, "nebula-pulse-watch-v1.1.15.aab")
        if os.path.exists(aab):
            names = zipfile.ZipFile(aab).namelist()
            for name in ("icon_heart", "icon_steps", "icon_battery",
                         "icon_battery_low"):
                self.assertTrue(any(name in n and n.endswith(".png")
                                    for n in names),
                                f"{name}.png fora do AAB do relógio")

    def test_avatar_selecionavel_lotus_padrao_velocidade_normal(self):
        # Configuração Despertar/Lótus com padrão de fábrica Lótus (id 1)
        self.assertIn('<ListConfiguration id="avatarChoice"', self.text)
        self.assertIn('defaultValue="1"', self.text)
        self.assertIn('cfg_avatar_lotus', self.text)
        self.assertIn('cfg_avatar_awakening', self.text)
        for res in ("avatar_awakening", "avatar_lotus_meditation"):
            self.assertIn(f'resource="{res}"', self.text)
            path = os.path.join(
                WATCH, f"src/main/res/drawable-nodpi/{res}.webp")
            data = open(path, "rb").read()
            self.assertEqual(data[:4], b"RIFF")
            durations = []
            idx = 0
            while True:
                idx = data.find(b"ANMF", idx)
                if idx < 0:
                    break
                chunk = data[idx + 8: idx + 8 + 16]
                if len(chunk) == 16:
                    durations.append(int.from_bytes(chunk[12:15], "little"))
                idx += 4
            self.assertGreaterEqual(len(durations), 50, f"{res}: frames")
            # velocidade normal/padrão: 50 ms/frame (não a lenta de 90)
            self.assertTrue(all(d == 50 for d in durations),
                            f"{res}: durações {sorted(set(durations))}")
        self.assertNotIn("avatar_combined", self.text)


if __name__ == "__main__":
    unittest.main(verbosity=2)
