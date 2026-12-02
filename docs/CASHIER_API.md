# Cashier API contract (v1 draft)

Kontrak untuk aplikasi kasir touchscreen (McD-style). User app **hanya QRIS**; pembayaran cash hanya di kasir.

## Auth
- Header: `Authorization: Bearer <cashier_device_token>`
- Device didaftarkan oleh admin (belum diimplementasi).

## Polling orders
`GET /api/v1/cashier/orders?status=paid,preparing`

Response item:
```json
{
  "order_number": "PU28B679P",
  "queue_number": "A-167",
  "ticket_scan_code": "WK-167M-XFQR",
  "total_cents": 6700000,
  "items": [{"name": "Combo A", "quantity": 1}],
  "status": "paid",
  "updated_at": "2026-12-11T10:00:00+07:00"
}
```

## Update status
`PATCH /api/v1/cashier/orders/{order_number}`

Body: `{"status": "preparing" | "ready"}`

## Webhooks (opsional)
User app payment gateway → `POST /api/v1/webhooks/qris` dengan idempotency key.

## Idempotency
Semua mutasi kasir wajib header `Idempotency-Key`.
