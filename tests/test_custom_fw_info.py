"""Identification block, project list and version sets of a custom firmware."""

import asyncio
from pathlib import Path
from unittest.mock import MagicMock, patch

import yaml

from custom_components.marstek_modbus_suite import websocket

from custom_components.marstek_modbus_suite.helpers.custom_fw_info import (
    check_versions,
    decode_block,
    find_build,
    normalize_version,
)

ROOT = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite"
WORDS = [0x4D43, 1, 1, 9028, 1, 149, 0, 0, 0x00FF, 0xFFFF, 0, 0, 0, 0, 0, 0]


def projects():
    text = (ROOT / "registers/custom_fw/1_sphings79/project.yaml").read_text(encoding="utf-8")
    project = yaml.safe_load(text)
    return {project["id"]: project}


def test_block_of_9028():
    block = decode_block(WORDS)
    assert (block["project"], block["build"], block["model"]) == (1, 9028, 1)
    assert block["features"] == list(range(24))


def test_no_block():
    assert decode_block(None) is None
    assert decode_block([0] * 16) is None
    assert decode_block(WORDS[:5]) is None


def test_listed_build():
    project, build = find_build(projects(), decode_block(WORDS))
    assert project["name"] == "sphings79"
    assert build["bms"] == 7025


def test_release_versions_compare_as_four_digits():
    assert normalize_version(702) == 7020
    rows = check_versions({"bms": 7021}, {"bms": [7025, 702]})
    assert rows[0]["ok"] is False
    assert check_versions({"bms": 7025}, {"bms": [703]})[0]["ok"] is True


def test_unlisted_build_judges_nothing():
    assert check_versions(None, {"control": 9030})[0]["ok"] is None


def test_any_stock_and_unread():
    required = {"mppt": None, "micro": 8022}
    rows = check_versions(required, {"mppt": 107, "micro": None})
    assert {row["part"]: row["ok"] for row in rows} == {"mppt": True, "micro": None}


def answer(registers, model="d", paused=False):
    """Run the websocket command against a battery serving these registers."""
    hass = MagicMock()
    coordinator = MagicMock()
    coordinator.polling_paused = paused
    coordinator.custom_fw_enabled = True
    coordinator.active_pack_count = 2
    coordinator.config_entry.data = {"device_version": model}

    async def read(register, count, **_):
        words = [registers.get(register + i) for i in range(count)]
        return None if None in words else words

    async def run_job(func):
        return func()

    coordinator.client.async_read_holding_registers = read
    hass.async_add_executor_job = run_job
    connection = MagicMock()
    with patch.object(websocket, "_coordinator_of", return_value=coordinator):
        asyncio.run(
            websocket.websocket_custom_fw_info.__wrapped__(
                hass, connection, {"id": 1, "device_id": "x"}
            )
        )
    return connection.send_result.call_args.args[1]


def test_answer_for_9028():
    registers = {20900 + i: word for i, word in enumerate(WORDS)}
    registers.update({30200: 9028, 30202: 8022, 34010: 7025, 34110: 702, 30205: 107})
    result = answer(registers)
    assert result["project"]["name"] == "sphings79"
    assert result["listed"] and result["model_matches"]
    # Cloud free comes from the project list, as 9028 does not report it.
    assert result["block"]["features"] == list(range(25))
    ok = {row["part"]: row["ok"] for row in result["versions"]}
    assert ok == {"control": True, "micro": True, "bms": False, "mppt": True}


def test_answer_for_stock():
    result = answer({30200: 149}, model="a")
    assert (result["control"], result["block"]) == (149, None)
    assert "versions" not in result


def test_paused_reads_nothing():
    assert answer({}, paused=True) == {"paused": True}
