"""Business rules: shipping and stock."""

FREE_SHIPPING_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000              # VND


def calculate_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal (VND integers)."""
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    return SHIPPING_FEE


def calculate_total(subtotal: int) -> tuple[int, int]:
    """Return (shipping_fee, total) for a given subtotal."""
    shipping = calculate_shipping(subtotal)
    return shipping, subtotal + shipping


def check_stock(available: int, requested: int) -> bool:
    """Return True when the requested quantity can be fulfilled."""
    return available > 0 and requested > 0 and requested <= available
