-- DeliMart sample supermarket data
-- Development database only. Run once after schema.sql on empty tables.
USE `Delimart`;
START TRANSACTION;

-- Product categories
INSERT INTO `categories` (`CategoryID`, `CategoryName`, `Description`) VALUES
  (1, 'Produce', 'Fresh fruits and vegetables'),
  (2, 'Dairy & Eggs', 'Milk, cheese and eggs'),
  (3, 'Bakery', 'Bread and baked goods'),
  (4, 'Meat & Seafood', 'Fresh meat and seafood'),
  (5, 'Pantry', 'Shelf-stable groceries'),
  (6, 'Beverages', 'Juices and bottled drinks');

-- Product catalog
INSERT INTO `products` (`ProductID`, `CategoryID`, `ProductName`, `Price`, `SKU`, `Unit`) VALUES
  (1, 1, 'Bananas', 1.49, 'DM-0001', 'lb'),
  (2, 1, 'Gala Apples', 2.49, 'DM-0002', 'lb'),
  (3, 1, 'Baby Spinach', 3.29, 'DM-0003', 'bag'),
  (4, 1, 'Carrots', 1.99, 'DM-0004', 'bag'),
  (5, 2, 'Whole Milk', 3.79, 'DM-0005', 'gallon'),
  (6, 2, 'Large Eggs', 3.49, 'DM-0006', 'dozen'),
  (7, 2, 'Greek Yogurt', 1.29, 'DM-0007', 'cup'),
  (8, 2, 'Cheddar Cheese', 3.99, 'DM-0008', '8 oz'),
  (9, 3, 'Whole Wheat Bread', 2.99, 'DM-0009', 'loaf'),
  (10, 3, 'Bagels', 3.49, 'DM-0010', '6 pack'),
  (11, 3, 'Croissants', 4.49, 'DM-0011', '4 pack'),
  (12, 3, 'Dinner Rolls', 2.79, 'DM-0012', '12 pack'),
  (13, 4, 'Chicken Breast', 5.49, 'DM-0013', 'lb'),
  (14, 4, 'Ground Beef', 6.49, 'DM-0014', 'lb'),
  (15, 4, 'Salmon Fillet', 9.99, 'DM-0015', 'lb'),
  (16, 4, 'Turkey Breast', 6.99, 'DM-0016', 'lb'),
  (17, 5, 'Long Grain Rice', 3.99, 'DM-0017', '2 lb'),
  (18, 5, 'Penne Pasta', 1.79, 'DM-0018', 'box'),
  (19, 5, 'Black Beans', 1.19, 'DM-0019', 'can'),
  (20, 5, 'Olive Oil', 8.99, 'DM-0020', '500 ml'),
  (21, 6, 'Orange Juice', 4.29, 'DM-0021', '52 oz'),
  (22, 6, 'Bottled Water', 4.99, 'DM-0022', '24 pack'),
  (23, 6, 'Apple Juice', 3.49, 'DM-0023', '64 oz'),
  (24, 6, 'Sparkling Water', 4.49, 'DM-0024', '8 pack');

-- Inventory levels
INSERT INTO `inventory` (`ProductID`, `Quantity`, `ReorderLevel`) VALUES
  (1, 65, 10),
  (2, 40, 10),
  (3, 8, 10),
  (4, 32, 10),
  (5, 35, 10),
  (6, 42, 10),
  (7, 50, 10),
  (8, 18, 10),
  (9, 25, 10),
  (10, 15, 10),
  (11, 7, 10),
  (12, 20, 10),
  (13, 24, 10),
  (14, 18, 10),
  (15, 12, 10),
  (16, 14, 10),
  (17, 45, 10),
  (18, 60, 10),
  (19, 55, 10),
  (20, 16, 10),
  (21, 20, 10),
  (22, 40, 10),
  (23, 22, 10),
  (24, 28, 10);

COMMIT;
