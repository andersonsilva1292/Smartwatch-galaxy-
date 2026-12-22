#!/usr/bin/env python3
"""Automação de testes QA do Nebula Pulse.

Roda sem aparelho: valida regras de versão, manifesto, recursos
referenciados pelo watchface, paridade de strings e os AABs gerados.
Uso: python3 tests/test_nebula_qa.py
"""
import os
import re
import sys
import unittest
import xml.etree.ElementTree as ET
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WATCH = os.path.join(ROOT, "app")
PHONE = os.path.join(ROOT, "phone")


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def gradle_value(module, key):
    text = read(os.path.join(module, "build.gradle.kts"))
    m = re.search(rf"{key}\s*=\s*\"?([\w.]+)\"?", text)
    return m.group(1) if m else None


class TestVersionRules(unittest.TestCase):
    def test_watch_version_code_range(self):
        code = int(gradle_value(WATCH, "versionCode"))
        self.assertTrue(1 <= code <= 9999, f"code do relógio fora da faixa: {code}")

    def test_phone_code_is_watch_plus_10000(self):
        watch = int(gradle_value(WATCH, "versionCode"))
        phone = int(gradle_value(PHONE, "versionCode"))
        self.assertEqual(phone, 10000 + watch)

    def test_version_names_match(self):
        self.assertEqual(gradle_value(WATCH, "versionName"),
                         gradle_value(PHONE, "versionName"))

    def test_same_package(self):
        for module in (WATCH, PHONE):
            text = read(os.path.join(module, "build.gradle.kts"))
            self.assertIn('applicationId = "com.watchstudio.gw7.dynamic"', text)


class TestWatchface(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.xml_path = os.path.join(WATCH, "src/main/res/raw/watchface.xml")
        cls.text = read(cls.xml_path)
        cls.tree = ET.parse(cls.xml_path)

    def test_xml_well_formed(self):
        self.assertEqual(self.tree.getroot().tag, "WatchFace")

    def test_no_invalid_interpolation(self):
        self.assertNotIn("ACCELERATE", self.text)

    def test_no_repeat_count_or_mode(self):
        self.assertNotIn("repeatCount", self.text)
        self.assertNotIn("repeatMode", self.text)

    def test_referenced_drawables_exist(self):
        existing = set()
        for d in ("drawable-nodpi", "drawable"):
            drawable_dir = os.path.join(WATCH, "src/main/res", d)
            if os.path.isdir(drawable_dir):
                existing |= {os.path.splitext(f)[0] for f in os.listdir(drawable_dir)}
        refs = set(re.findall(r'resource="([\w]+)"', self.text))
        missing = refs - existing
        self.assertEqual(missing, set(), f"recursos faltando: {missing}")

    def test_no_orphan_hands(self):
        # Ponteiros analógicos removidos na simplificação intencional (1.1.9+)
        for hand in ("hand_hour", "hand_minute", "hand_second"):
            self.assertNotIn(f'resource="{hand}"', self.text)


class TestManifests(unittest.TestCase):
    def test_watch_is_declarative(self):
        text = read(os.path.join(WATCH, "src/main/AndroidManifest.xml"))
        self.assertIn('android:hasCode="false"', text)

    def test_phone_has_launcher(self):
        text = read(os.path.join(PHONE, "src/main/AndroidManifest.xml"))
        self.assertIn("android.intent.category.LAUNCHER", text)


class TestStringsParity(unittest.TestCase):
    def string_names(self, module, folder):
        path = os.path.join(module, "src/main/res", folder, "strings.xml")
        if not os.path.exists(path):
            return None
        return {e.get("name") for e in ET.parse(path).getroot()}

    def test_locales_match_default(self):
        for module in (WATCH, PHONE):
            base = self.string_names(module, "values")
            res = os.path.join(module, "src/main/res")
            for folder in sorted(os.listdir(res)):
                if folder.startswith("values-"):
                    names = self.string_names(module, folder)
                    if names is not None:
                        self.assertEqual(
                            names, base,
                            f"{module}/{folder} diverge do values padrão")


class TestBundles(unittest.TestCase):
    """Valida os AABs assinados quando presentes (pula se não existirem)."""

    AAB_DIR = os.path.expanduser("~/workspace/your_files/nebula-pulse-v1.1.15")

    def bundle(self, kind):
        path = os.path.join(self.AAB_DIR, f"nebula-pulse-{kind}-v1.1.15-unsigned.aab")
        if not os.path.exists(path):
            self.skipTest(f"AAB {kind} não encontrado")
        return zipfile.ZipFile(path)

    def test_watch_bundle_has_no_dex(self):
        names = self.bundle("watch").namelist()
        self.assertFalse([n for n in names if n.endswith(".dex")],
                         "mostrador declarativo não pode ter dex")

    def test_bundles_unsigned_until_signing(self):
        for kind in ("watch", "phone"):
            names = self.bundle(kind).namelist()
            self.assertFalse(any(n.startswith("META-INF/") and
                                 n.endswith((".RSA", ".DSA", ".EC"))
                                 for n in names), f"{kind} já assinado")


if __name__ == "__main__":
    unittest.main(verbosity=2)
