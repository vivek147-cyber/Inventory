-- SUPPLYLINK SUPABASE RLS POLICIES
-- Run this in the Supabase SQL Editor to secure your tables.

-- 1. Enable RLS on all tables
ALTER TABLE "Profile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Shop" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Sale" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SaleItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Delivery" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DeliveryItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Alert" ENABLE ROW LEVEL SECURITY;

-- 2. Profile Policies
CREATE POLICY "Users can view their own profile" ON "Profile"
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON "Profile"
FOR UPDATE USING (auth.uid() = id);

-- 3. Shop Policies
CREATE POLICY "Users can view their own shop" ON "Shop"
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM "Profile" 
    WHERE "Profile".id = auth.uid() AND ("Profile".id = "Shop"."profileId" OR "Profile".role = 'SUPER_ADMIN')
  )
);

CREATE POLICY "Users can update their own shop" ON "Shop"
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM "Profile" 
    WHERE "Profile".id = auth.uid() AND "Profile".id = "Shop"."profileId"
  )
);

-- 4. Dependent Tables (Scoping by shop isolation)
-- We check if the user OWNS the shop that the record belongs to.

-- Function helper to check shop ownership
CREATE OR REPLACE FUNCTION check_shop_ownership(target_shop_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM "Shop" 
    WHERE id = target_shop_id AND "profileId" = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Category
CREATE POLICY "Shop owners can manage their categories" ON "Category"
FOR ALL USING (check_shop_ownership("shopId"));

-- Product
CREATE POLICY "Shop owners can manage their products" ON "Product"
FOR ALL USING (check_shop_ownership("shopId"));

-- Sale
CREATE POLICY "Shop owners can manage their sales" ON "Sale"
FOR ALL USING (check_shop_ownership("shopId"));

-- SaleItem
CREATE POLICY "Shop owners can manage their sale items" ON "SaleItem"
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM "Sale" WHERE id = "saleId" AND check_shop_ownership("shopId")
  )
);

-- Delivery
CREATE POLICY "Shop owners can manage their deliveries" ON "Delivery"
FOR ALL USING (check_shop_ownership("shopId"));

-- DeliveryItem
CREATE POLICY "Shop owners can manage their delivery items" ON "DeliveryItem"
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM "Delivery" WHERE id = "deliveryId" AND check_shop_ownership("shopId")
  )
);

-- Alert
CREATE POLICY "Shop owners can manage their alerts" ON "Alert"
FOR ALL USING (check_shop_ownership("shopId"));

-- 5. Special Service Role / Admin bypass (optional if using service_role Key)
-- CREATE POLICY "Admin bypass" ON "Shop" FOR ALL USING (auth.jwt()->>'role' = 'service_role');
