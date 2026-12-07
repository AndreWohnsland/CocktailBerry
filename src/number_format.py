"""Number formatting per UI language, mirroring web_client/src/numberFormat.ts.

The stdlib only formats per language through the process-wide locale, which may not be installed on the Pi,
so the separators of the supported languages live here.
"""

# Below this, volumes stay in ml, so everyday amounts don't flip between ml and l within one list.
_LITRE_THRESHOLD_ML = 10_000
# (group, decimal); languages not listed use the English ones
_SEPARATORS = {"de": (".", ","), "pl": ("\N{NO-BREAK SPACE}", ",")}


def format_number(value: float, language: str, fraction_digits: int = 0) -> str:
    group, decimal = _SEPARATORS.get(language, (",", "."))
    return f"{value:,.{fraction_digits}f}".translate(str.maketrans({",": group, ".": decimal}))


def format_volume(ml: float, language: str) -> str:
    if ml >= _LITRE_THRESHOLD_ML:
        return f"{format_number(ml / 1000, language, 1)} l"
    return f"{format_number(ml, language)} ml"


def format_cost(cents: float, language: str) -> str:
    """Costs are stored in hundredths of the currency (cents), which itself is not configured."""
    return format_number(cents / 100, language, 2)
