"""Custom registers are released by the identification block, nothing else."""

import asyncio
import types
from pathlib import Path

import pytest

from custom_components.marstek_modbus_suite.const import (
    CUSTOM_FW_DEVICE_VERSIONS,
    REGISTER_FILES,
)
from custom_components.marstek_modbus_suite.coordinator import MarstekCoordinator
from custom_components.marstek_modbus_suite.helpers.custom_fw_info import locked_reason
from custom_components.marstek_modbus_suite.helpers.custom_fw_registers import (
    CUSTOM_FW,
    load_projects,
)

ALL_BITS = 0xFFFFFF


def _block(project=1, model=1, spec=1, features=ALL_BITS):
    words = [0x4D43, spec, project, 9028, model, 149]
    words += [(features >> shift) & 0xFFFF for shift in (48, 32, 16, 0)]
    return words + [0] * 6


class Client:
    """A battery that answers the block with words, a refusal or nothing."""

    _connect_generation = 1

    def __init__(self, block, version=9028):
        self.block, self.version = block, version
        self.last_read_refused = False
        self.reads = []

    async def async_read_holding_registers(self, register, count, **kwargs):
        self.reads.append(register)
        if self.block == "timeout":
            return None
        if self.block == "exception":
            self.last_read_refused = True
            return None
        return self.block

    async def async_read_register(self, register, **kwargs):
        self.reads.append(register)
        return self.version


def _coordinator(client, device="d"):
    async def executor(func, *args):
        return func(*args)

    async def remember(project):
        fake.remembered = project

    fake = types.SimpleNamespace(
        polling_paused=False,
        client=client,
        hass=types.SimpleNamespace(async_add_executor_job=executor),
        config_entry=types.SimpleNamespace(data={"device_version": device}),
        host="battery",
        port=502,
        custom_fw_verified=False,
        custom_fw_version=None,
        custom_fw_project=None,
        custom_fw_features=frozenset(),
        custom_fw_build=None,
        _custom_fw_block_seen=False,
        remembered=None,
        _custom_fw_checked=None,
        _custom_fw_locked=None,
        _scan_options={},
        _update_scan_intervals=lambda options: None,
        _call_guard_timeout=lambda **kwargs: 5,
        _async_remember_project=remember,
    )
    fake._async_identify_custom_fw = types.MethodType(
        MarstekCoordinator._async_identify_custom_fw, fake
    )
    return fake


def _verify(fake):
    return asyncio.run(MarstekCoordinator.async_verify_custom_fw(fake, force=True))


def test_a_listed_project_on_its_model_is_released():
    fake = _coordinator(Client(_block()))
    assert _verify(fake)
    assert fake.custom_fw_project == 1 and fake.remembered == 1
    # Bit 24 comes from the project list, 9028 does not report it.
    assert fake.custom_fw_features == frozenset(range(25))


@pytest.mark.parametrize(
    "answer",
    [
        "exception",
        [0] * 16,
        [0x1234] + [0] * 15,
        _block(project=2),
        _block(project=65535),
        _block(model=2),
        _block(spec=2),
    ],
)
def test_everything_else_stays_locked_despite_a_9xxx_version(answer):
    fake = _coordinator(Client(answer))
    assert not _verify(fake)
    assert fake.custom_fw_features == frozenset() and fake.remembered is None
    # An answer: asked again only after the usual interval.
    assert fake._custom_fw_checked is not None


def test_a_block_on_another_device_model_stays_locked():
    assert not _verify(_coordinator(Client(_block()), device="a"))


def test_no_answer_is_not_no_block_and_is_asked_again():
    client = Client("timeout")
    fake = _coordinator(client)
    assert not _verify(fake)
    assert fake._custom_fw_checked is None and fake._custom_fw_locked is None
    client.block = _block()
    assert asyncio.run(MarstekCoordinator.async_verify_custom_fw(fake))


def test_release_does_not_need_register_30200():
    assert _verify(_coordinator(Client(_block(), version=None)))


def test_the_reason_is_logged_once(caplog):
    fake = _coordinator(Client(_block(project=7)))
    _verify(fake)
    _verify(fake)
    assert caplog.text.count("project 7 is not part of the integration") == 1


def test_a_project_without_the_model_is_locked():
    projects = {2: {"builds": {3: {}}}}
    block = {"spec": 1, "project": 2, "model": 1}
    assert locked_reason(projects, block, "d")
    assert locked_reason(projects, {**block, "model": 3}, "e v3") is None


def _coordinator_with(**state):
    fake = types.SimpleNamespace(
        custom_fw_verified=True,
        custom_fw_project=1,
        custom_fw_features=frozenset({1, 20}),
        custom_fw_build=9028,
        _custom_fw_block_seen=True,
        _build_rules={},
        active_pack_count=1,
        data={},
    )
    fake.__dict__.update(state)
    for name in ("_rules_of", "_storage_of"):
        setattr(fake, name, types.MethodType(getattr(MarstekCoordinator, name), fake))
    return fake


def _available(definition, **state):
    return MarstekCoordinator.definition_available(
        _coordinator_with(**state), {"custom_fw": True, **definition}
    )


def _storage(definition, **state):
    return _coordinator_with(**state)._storage_of(definition)


def test_a_definition_needs_its_feature_bit():
    assert _available({"feature": 1})
    assert not _available({"feature": 2})


RULES = {1: {"slot": {"storage": "ram", "eeprom_from_build": 9025, "min_build": 9999}}}


def test_the_rules_of_one_project_do_not_bind_another():
    definition = {"key": "slot", "feature": 1}
    assert not _available(definition, _build_rules=RULES)
    assert _available(definition, _build_rules=RULES, custom_fw_project=2)


def test_a_definition_of_another_project_is_not_available():
    assert not _available({"project": 2}, custom_fw_project=1)
    assert _available({"project": 2}, custom_fw_project=2)


SLOT = {"key": "slot", "storage": "ram"}


def test_storage_follows_the_build_from_register_20903():
    assert _storage(SLOT, _build_rules=RULES, custom_fw_build=9024) == "ram"
    assert _storage(SLOT, _build_rules=RULES, custom_fw_build=9025) == "eeprom"
    # A release has three digits and is newer than the betas before it.
    assert _storage(SLOT, _build_rules=RULES, custom_fw_build=903) == "eeprom"


def test_another_firmware_is_marked_only_as_its_project_says():
    assert _storage(SLOT, _build_rules=RULES, custom_fw_project=2) is None
    locked = {"custom_fw_verified": False, "_build_rules": RULES}
    assert _storage(SLOT, **locked) is None


def test_without_a_block_stock_keeps_its_marking():
    state = {"custom_fw_verified": False, "_custom_fw_block_seen": False, "_build_rules": RULES}
    assert _storage(SLOT, **state, data={"ems_version": 150}) == "ram"
    # An older custom build: what some build stores differently stays unmarked.
    assert _storage(SLOT, **state, data={"ems_version": 9025}) is None
    other = {"key": "force_mode", "storage": "ram"}
    assert _storage(other, **state, data={"ems_version": 9025}) == "ram"


def test_the_model_list_matches_the_files():
    have = {
        model
        for model, name in REGISTER_FILES.items()
        if any(CUSTOM_FW.glob(f"*/{name}"))
    }
    assert have == CUSTOM_FW_DEVICE_VERSIONS
    for number, project in load_projects().items():
        assert project["id"] == number and project["builds"]
