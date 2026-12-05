"""Tests for shipping and stock business rules."""
import pytest
from backend.app.rules import calculate_shipping, calculate_total, check_stock

# --- Shipping tests ---

def test_shipping_free_at_threshold():
    assert calculate_shipping(500_000) == 0

def test_shipping_free_above_threshold():
    assert calculate_shipping(1_000_000) == 0

def test_shipping_fee_below_threshold():
    assert calculate_shipping(499_999) == 30_000

def test_shipping_fee_zero_subtotal():
    assert calculate_shipping(0) == 30_000

def test_shipping_fee_small_order():
    assert calculate_shipping(190_000) == 30_000

def test_total_with_shipping():
    shipping, total = calculate_total(190_000)
    assert shipping == 30_000
    assert total == 220_000

def test_total_free_shipping():
    shipping, total = calculate_total(500_000)
    assert shipping == 0
    assert total == 500_000

def test_total_above_threshold():
    shipping, total = calculate_total(1_500_000)
    assert shipping == 0
    assert total == 1_500_000

# --- Stock tests ---

def test_stock_ok():
    assert check_stock(available=5, requested=3) is True

def test_stock_exact():
    assert check_stock(available=3, requested=3) is True

def test_stock_over():
    assert check_stock(available=2, requested=3) is False

def test_stock_zero_available():
    assert check_stock(available=0, requested=1) is False

def test_stock_zero_requested():
    assert check_stock(available=5, requested=0) is False

def test_stock_one_available_one_requested():
    assert check_stock(available=1, requested=1) is True
