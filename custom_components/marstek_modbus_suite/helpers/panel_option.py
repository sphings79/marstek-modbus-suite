"""Whether the sidebar panel is wanted, free of Home Assistant."""


def panel_wanted(all_options, key: str, default: bool = True) -> bool:
    """One entry that says no hides the panel.

    A battery added later carries no value of its own and so does not bring the
    panel back.
    """
    return all(options.get(key, default) for options in all_options)
