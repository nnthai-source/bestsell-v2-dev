ALTER TABLE staging_orders ADD COLUMN subtotal_vnd INTEGER NOT NULL DEFAULT 0;
ALTER TABLE staging_orders ADD COLUMN shipping_fee_vnd INTEGER NOT NULL DEFAULT 0;
ALTER TABLE staging_orders ADD COLUMN fulfillment_method TEXT NOT NULL DEFAULT 'pickup';
ALTER TABLE staging_orders ADD COLUMN pickup_point_id TEXT NOT NULL DEFAULT '';
ALTER TABLE staging_orders ADD COLUMN pickup_point_label TEXT NOT NULL DEFAULT '';
ALTER TABLE staging_orders ADD COLUMN delivery_address TEXT NOT NULL DEFAULT '';
