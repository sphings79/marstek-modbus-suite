"""Meter settings of the custom firmware as register words, free of Home Assistant."""

from __future__ import annotations

import ipaddress
import re

# Takes one of these hits of the meter search over (48523 = number of the hit).
TAKE_REGISTER = 48523
HITS_REGISTER = 48522
RESULTS_REGISTER = 48530
RESULT_WORDS = 8
MAX_HITS = 8

CT_ID_LENGTH = 12
CT_ID_PATTERN = r"^([0-9a-zA-Z]{12})?$"
IPV4_PATTERN = r"^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$"


def ip_words(text: str) -> list[int]:
    """"192.168.1.20" -> [0xC0A8, 0x0114]; raises ValueError."""
    value = int(ipaddress.IPv4Address(text.strip()))
    return [value >> 16, value & 0xFFFF]


def words_ip(words: list[int]) -> str:
    return str(ipaddress.IPv4Address((words[0] << 16) | words[1]))


def ct_id_words(text: str) -> list[int]:
    """Two characters per register, the first in the high byte; "" is six zeros."""
    text = text.strip()
    if not re.fullmatch(CT_ID_PATTERN, text):
        raise ValueError("a CT ID is 12 characters 0-9, a-z, A-Z, or empty")
    if not text:
        return [0] * (CT_ID_LENGTH // 2)
    raw = text.encode("ascii")
    return [(raw[i] << 8) | raw[i + 1] for i in range(0, CT_ID_LENGTH, 2)]


def words_ct_id(words: list[int]) -> str:
    raw = bytes(byte for word in words for byte in (word >> 8, word & 0xFF))
    return raw.split(b"\0")[0].decode("ascii", errors="ignore")


def decode_hits(words: list[int], count: int) -> list[dict]:
    """The hits of a search: number (as 48523 takes it), IP and CT ID."""
    hits = []
    for index in range(min(count, MAX_HITS, len(words) // RESULT_WORDS)):
        block = words[index * RESULT_WORDS : (index + 1) * RESULT_WORDS]
        hits.append(
            {"number": index + 1, "ip": words_ip(block[:2]), "ct_id": words_ct_id(block[2:])}
        )
    return hits
