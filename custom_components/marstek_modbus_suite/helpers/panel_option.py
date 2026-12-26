"""Who the sidebar panel is for, free of Home Assistant."""


def panel_visibility(all_options, key: str, choices) -> str:
    """The strictest choice of all entries; `choices` runs from least strict.

    A battery added later carries no value of its own and so does not bring the
    panel back. An unknown value counts as no value.
    """
    chosen = [options.get(key) for options in all_options]
    return max(
        (value for value in chosen if value in choices),
        key=choices.index,
        default=choices[0],
    )
