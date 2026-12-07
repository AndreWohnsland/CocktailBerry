from collections.abc import Callable, Sequence
from enum import IntEnum

from PyQt6.QtCore import QSize, Qt
from PyQt6.QtGui import QFont
from PyQt6.QtWidgets import (
    QBoxLayout,
    QGridLayout,
    QLabel,
    QProgressBar,
    QPushButton,
    QSizePolicy,
    QSpacerItem,
    QWidget,
)

SMALL_FONT = 14
MEDIUM_FONT = 16
LARGE_FONT = 18
HEADER_FONT = 22

NARROW_WIDTH_THRESHOLD = 700


class FontSize(IntEnum):
    SMALL = SMALL_FONT
    MEDIUM = MEDIUM_FONT
    LARGE = LARGE_FONT
    HEADER = HEADER_FONT


class RowCounter:
    def __init__(self, value: int = 0) -> None:
        self.value = value


def adjust_font(element: QWidget, font_size: int, bold: bool = False) -> None:
    """Adjust the font to given size and optional bold."""
    font = QFont()
    font.setPointSize(font_size)
    font.setBold(bold)
    weight = font.Weight.Bold if bold else font.Weight.Normal
    font.setWeight(weight)
    element.setFont(font)


def set_underline(element: QWidget, underline: bool) -> None:
    """Set the strike through property of the font."""
    font = element.font()
    font.setUnderline(underline)
    element.setFont(font)


def set_strike_through(element: QWidget, strike_through: bool) -> None:
    """Set the strike through property of the font."""
    font = element.font()
    font.setStrikeOut(strike_through)
    element.setFont(font)


def create_spacer(height: int, width: int = 20, expand: bool = False) -> QSpacerItem:
    """Create a spacer of given height and optional width."""
    policy = QSizePolicy.Policy.Expanding if expand else QSizePolicy.Policy.Fixed
    return QSpacerItem(width, height, QSizePolicy.Policy.Minimum, policy)


def create_button(
    label: str,
    parent: QWidget | None = None,
    font_size: int = LARGE_FONT,
    max_w: int = 16777215,
    max_h: int = 200,
    min_w: int = 0,
    min_h: int = 70,
    bold: bool = True,
    css_class: str | None = None,
) -> QPushButton:
    btn = QPushButton(label, parent)
    btn.setMaximumSize(QSize(max_w, max_h))
    btn.setMinimumSize(QSize(min_w, min_h))
    adjust_font(btn, font_size, bold)
    if css_class is not None:
        btn.setProperty("cssClass", css_class)
    return btn


def create_label(
    text: str,
    font_size: int,
    bold: bool = False,
    centered: bool = False,
    max_w: int = 16777215,
    max_h: int = 200,
    min_w: int = 0,
    min_h: int = 20,
    css_class: str | None = None,
    word_wrap: bool = False,
) -> QLabel:
    """Create a label with given text and properties."""
    label = QLabel(text)
    label.setMaximumSize(QSize(max_w, max_h))
    label.setMinimumSize(QSize(min_w, min_h))
    adjust_font(label, font_size, bold)
    if centered:
        label.setAlignment(Qt.AlignmentFlag.AlignCenter)
    if css_class is not None:
        label.setProperty("cssClass", css_class)
    if word_wrap:
        label.setWordWrap(True)
        # a word-wrapped QLabel does not advertise height-for-width by default, so the layout reserves
        # only a single line's height and clips the wrapped text (most visible when the label is shown
        # after being hidden). Opt into height-for-width so the layout allocates the real wrapped height.
        policy = label.sizePolicy()
        policy.setHeightForWidth(True)
        label.setSizePolicy(policy)
    return label


def add_grid_spacer(grid: QGridLayout, row_counter: RowCounter) -> None:
    """Add a spacer to the grid layout and increment row."""
    spacer_label = create_label("", 12)
    spacer_label.setMaximumSize(QSize(16777215, 30))
    grid.addWidget(spacer_label, row_counter.value, 0, 1, 1)
    row_counter.value += 1


def add_grid_text(grid: QGridLayout, row_counter: RowCounter, text: str, font_size: int = MEDIUM_FONT) -> None:
    """Add a text to the grid layout and increment row."""
    text_label = create_label(text, font_size, False, True)
    grid.addWidget(text_label, row_counter.value, 0, 1, 3)
    row_counter.value += 1


def add_grid_header(grid: QGridLayout, row_counter: RowCounter, text: str) -> None:
    """Add a header to the grid layout and increment row by 2."""
    header_label = create_label(text, 20, True, True, css_class="header-underline", min_h=40, max_h=50)
    grid.addWidget(header_label, row_counter.value, 0, 1, 3)
    row_counter.value += 2


def generate_grid_bar_chart(
    parent: QWidget,
    grid: QGridLayout,
    row_counter: RowCounter,
    names: list,
    values: list,
    format_value: Callable[[float], str],
) -> None:
    """Generate one bar in the grid for each name/value and increment row."""
    if not values:
        return
    max_value = max(values)
    for name, value in zip(names, values):
        grid.addWidget(create_label(f"{name} ", 20, False, True), row_counter.value, 0, 1, 1)
        grid.addWidget(
            create_label(f" {format_value(value)} ", 20, True, True, css_class="secondary"), row_counter.value, 1, 1, 1
        )
        displayed_bar = QProgressBar(parent)
        displayed_bar.setTextVisible(False)
        displayed_bar.setProperty("cssClass", "no-bg")
        displayed_bar.setValue(int(100 * value / max_value) if max_value else 0)
        grid.addWidget(displayed_bar, row_counter.value, 2, 1, 1)
        row_counter.value += 1


def generate_bottle_management(row: int) -> int:
    """Generate a row for bottle management."""
    return row


def apply_responsive_layouts(
    width: int,
    layouts: Sequence[QBoxLayout],
    threshold: int = NARROW_WIDTH_THRESHOLD,
) -> None:
    """Flip QBoxLayouts to vertical when ``width < threshold``, else horizontal.

    Intended to be called from a widget's ``resizeEvent``. Skips layouts whose
    direction already matches the target to avoid redundant relayouts.
    """
    direction = QBoxLayout.Direction.TopToBottom if width < threshold else QBoxLayout.Direction.LeftToRight
    for layout in layouts:
        if layout.direction() != direction:
            layout.setDirection(direction)


def repack_grid(
    layout: QGridLayout,
    items: Sequence[tuple[QWidget, int]],
    columns: int,
    skip: Callable[[QWidget], bool] | None = None,
) -> None:
    """Reflow widgets in a QGridLayout to ``columns`` columns, row-major.

    items: list of (widget, span). Span is clamped to ``columns``; full-span
    widgets are forced onto a fresh row. Skipped widgets are hidden and
    omitted; surviving widgets are made visible.
    """
    if columns < 1:
        raise ValueError("columns must be >= 1")
    for widget, _ in items:
        layout.removeWidget(widget)
    row = 0
    col = 0
    for widget, span in items:
        if skip is not None and skip(widget):
            widget.setVisible(False)
            continue
        widget.setVisible(True)
        effective_span = min(span, columns)
        if effective_span == columns and col != 0:
            row += 1
            col = 0
        layout.addWidget(widget, row, col, 1, effective_span)
        col += effective_span
        if col >= columns:
            row += 1
            col = 0
