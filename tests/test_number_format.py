import pytest

from src.number_format import format_cost, format_volume


@pytest.mark.parametrize(
    ("language", "small", "large", "cost"),
    [
        ("en", "9,800 ml", "434.4 l", "444.54"),
        ("de", "9.800 ml", "434,4 l", "444,54"),
        ("pl", "9 800 ml", "434,4 l", "444,54"),
    ],
)
def test_formats_use_language_separators(language: str, small: str, large: str, cost: str) -> None:
    assert format_volume(9800, language) == small
    assert format_volume(434423, language) == large
    assert format_cost(44454, language) == cost


def test_volume_switches_to_litres_at_ten_litres() -> None:
    assert format_volume(9999, "en") == "9,999 ml"
    assert format_volume(10000, "en") == "10.0 l"
