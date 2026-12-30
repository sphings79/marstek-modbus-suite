"""Websocket command the panel writes through.

marstek_modbus_suite/press_button
    A button press with the two-step confirmation done here rather than by the
    entity. A call without a token for a button that needs a confirmation
    writes nothing and answers with the warning and a one-time token; a call
    with that token inside the window writes once. The token is bound to the
    entity and to the connection and user that armed it, and it lives apart
    from the entity's own two-press state, so a press in Home Assistant's UI
    shortly before cannot turn the panel's first click into a write. Nothing
    here raises for the expected first step, so Home Assistant logs no error
    for it either (its call_service path logs every ServiceValidationError).

It is admin-only. Errors are sent with the translation key and placeholders
of the integration's exceptions, so the panel can show them in the user's
language.
"""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import async_get_platforms
from homeassistant.helpers.translation import async_get_translations

from .button import MarstekButton
from .const import (
    BUTTON_CONFIRM_WINDOW,
    CUSTOM_FW_VERSION_REGISTER,
    DOMAIN,
)
from .helpers.custom_fw_registers import load_projects
from .helpers.custom_fw_info import (
    BLOCK_START,
    BLOCK_WORDS,
    BMS_REGISTER,
    BMS_STEP,
    build_features,
    MICRO_REGISTER,
    MODEL_CODES,
    MPPT_REGISTER,
    check_versions,
    decode_block,
    find_build,
    locked_reason,
)

_LOGGER = logging.getLogger(__name__)

WS_PRESS_BUTTON = f"{DOMAIN}/press_button"

WS_CUSTOM_FW_INFO = f"{DOMAIN}/custom_fw/info"


ERR_CONFIRM_EXPIRED = "confirm_expired"


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register the commands; called once per run from async_setup."""
    websocket_api.async_register_command(hass, websocket_press_button)
    websocket_api.async_register_command(hass, websocket_custom_fw_info)
    websocket_api.async_register_command(hass, websocket_meter_hits)
    websocket_api.async_register_command(hass, websocket_meter_take)


def _send_translated_error(
    connection: websocket_api.ActiveConnection,
    msg_id: int,
    code: str,
    err: HomeAssistantError,
) -> None:
    connection.send_error(
        msg_id,
        code,
        str(err),
        translation_domain=err.translation_domain,
        translation_key=err.translation_key,
        translation_placeholders=err.translation_placeholders,
    )


def _send_key_error(
    connection: websocket_api.ActiveConnection,
    msg_id: int,
    code: str,
    translation_key: str,
    message: str,
) -> None:
    connection.send_error(
        msg_id,
        code,
        message,
        translation_domain=DOMAIN,
        translation_key=translation_key,
    )


def _find_button(hass: HomeAssistant, entity_id: str) -> MarstekButton | None:
    """The loaded button entity of this integration behind entity_id, if any."""
    for platform in async_get_platforms(hass, DOMAIN):
        if platform.domain != "button":
            continue
        entity = platform.entities.get(entity_id)
        if isinstance(entity, MarstekButton):
            return entity
    return None


async def _warning_text(hass: HomeAssistant, key: str, seconds: int) -> str:
    """The warning in the server's language, for a client without translations."""
    texts = await async_get_translations(hass, hass.config.language, "exceptions", {DOMAIN})
    text = texts.get(f"component.{DOMAIN}.exceptions.{key}.message", "")
    return text.replace("{seconds}", str(seconds))


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_PRESS_BUTTON,
        vol.Required("entity_id"): str,
        vol.Optional("confirm_token"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def websocket_press_button(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Press a button of this integration, with the panel's two-step confirmation."""
    msg_id = msg["id"]
    entity_id = msg["entity_id"]

    entry = er.async_get(hass).async_get(entity_id)
    if entry is None or entry.platform != DOMAIN or entry.domain != "button":
        connection.send_error(
            msg_id, websocket_api.ERR_NOT_FOUND, "not a Marstek Modbus button"
        )
        return
    if entry.disabled_by is not None:
        _send_key_error(
            connection,
            msg_id,
            websocket_api.ERR_NOT_ALLOWED,
            "press_disabled",
            "the button entity is disabled",
        )
        return
    button = _find_button(hass, entity_id)
    if button is None:
        connection.send_error(
            msg_id, websocket_api.ERR_NOT_FOUND, "button entity not loaded"
        )
        return
    if not button.available:
        _send_key_error(
            connection,
            msg_id,
            websocket_api.ERR_HOME_ASSISTANT_ERROR,
            "press_unavailable",
            "the battery is unavailable or paused",
        )
        return

    # The token belongs to this connection and this user; the entity is bound
    # by the token living on it.
    owner = (connection.user.id if connection.user else None, id(connection))
    token = msg.get("confirm_token")

    if button.needs_confirm:
        if token is None:
            key = button.confirm_translation_key
            placeholders = {"seconds": str(BUTTON_CONFIRM_WINDOW)}
            connection.send_result(
                msg_id,
                {
                    "needs_confirm": True,
                    "token": button.async_arm(owner),
                    "expires_in": BUTTON_CONFIRM_WINDOW,
                    "warning": await _warning_text(hass, key, BUTTON_CONFIRM_WINDOW),
                    "translation_domain": DOMAIN,
                    "translation_key": key,
                    "translation_placeholders": placeholders,
                },
            )
            return
        if not button.async_consume_token(token, owner):
            _send_key_error(
                connection,
                msg_id,
                ERR_CONFIRM_EXPIRED,
                "press_confirm_expired",
                "the confirmation is unknown, expired or already used; nothing was written",
            )
            return

    if not await button.async_press_confirmed():
        _send_key_error(
            connection,
            msg_id,
            websocket_api.ERR_HOME_ASSISTANT_ERROR,
            "press_write_failed",
            "writing the command failed",
        )
        return
    connection.send_result(msg_id, {"needs_confirm": False, "written": True})


def _coordinator_of(hass: HomeAssistant, device_id: str):
    """The coordinator of the config entry behind a device of this integration."""
    device = dr.async_get(hass).async_get(device_id)
    if device is None:
        return None
    # One config entry per device since Home Assistant 2026.8; older releases,
    # still supported here, only know the set.
    owner = getattr(device, "config_entry_id", None)
    for entry_id in (owner,) if owner else device.config_entries:
        coordinator = hass.data.get(DOMAIN, {}).get(entry_id)
        if coordinator is not None:
            return coordinator
    return None


async def _read_words(coordinator, register: int, count: int) -> list[int] | None:
    """One attempt: a refusal is the expected answer of a stock firmware."""
    try:
        return await coordinator.client.async_read_holding_registers(
            register, count, sensor_key="custom_fw_info", max_retries=1
        )
    except Exception as err:  # noqa: BLE001 - no answer only means no information
        _LOGGER.debug("Custom firmware info: register %s: %s", register, err)
        return None


async def _read_word(coordinator, register: int) -> int | None:
    words = await _read_words(coordinator, register, 1)
    return words[0] if words else None


@websocket_api.websocket_command(
    {vol.Required("type"): WS_CUSTOM_FW_INFO, vol.Required("device_id"): str}
)
@websocket_api.async_response
async def websocket_custom_fw_info(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """What custom firmware a battery runs. Reads only."""
    coordinator = _coordinator_of(hass, msg["device_id"])
    if coordinator is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "no such device")
        return
    if coordinator.polling_paused:
        connection.send_result(msg["id"], {"paused": True})
        return

    model = str(coordinator.config_entry.data.get("device_version", "")).strip().lower()
    control = await _read_word(coordinator, CUSTOM_FW_VERSION_REGISTER)
    block = decode_block(await _read_words(coordinator, BLOCK_START, BLOCK_WORDS))
    result: dict[str, Any] = {
        "paused": False,
        "control": control,
        "block": block,
    }

    if block is not None:
        projects = await hass.async_add_executor_job(load_projects)
        project, build = find_build(projects, block)
        block["features"] = sorted(build_features(projects, block))
        installed: dict[str, Any] = {
            "control": control,
            "micro": await _read_word(coordinator, MICRO_REGISTER),
            "bms": [
                await _read_word(coordinator, BMS_REGISTER + BMS_STEP * index)
                for index in range(coordinator.active_pack_count)
            ],
        }
        mppt = await _read_word(coordinator, MPPT_REGISTER)
        if mppt is not None:
            installed["mppt"] = mppt
        # Packs that are not there do not count against the set.
        installed["bms"] = [v for v in installed["bms"] if v]
        result.update(
            project=None
            if project is None
            else {"name": project["name"], "url": project["url"]},
            listed=build is not None,
            released=locked_reason(projects, block, model) is None,
            model_matches=MODEL_CODES.get(model) == block["model"],
            versions=check_versions(build, installed),
        )

    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/meter_search/hits",
        vol.Required("device_id"): str,
    }
)
@websocket_api.async_response
async def websocket_meter_hits(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """The hits of the meter search. Reads only."""
    coordinator = _coordinator_of(hass, msg["device_id"])
    if coordinator is None or coordinator.polling_paused:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "no such device")
        return
    try:
        hits = await coordinator.async_meter_hits()
    except HomeAssistantError:
        hits = None
    connection.send_result(msg["id"], {"hits": hits})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/meter_search/take",
        vol.Required("device_id"): str,
        vol.Required("number"): vol.All(int, vol.Range(min=1, max=8)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def websocket_meter_take(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Take one hit of the meter search over."""
    coordinator = _coordinator_of(hass, msg["device_id"])
    if coordinator is None or coordinator.polling_paused:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "no such device")
        return
    try:
        await coordinator.async_take_meter_hit(msg["number"])
    except HomeAssistantError as err:
        connection.send_error(
            msg["id"], websocket_api.ERR_HOME_ASSISTANT_ERROR, str(err.translation_key)
        )
        return
    connection.send_result(msg["id"], {"written": True})
