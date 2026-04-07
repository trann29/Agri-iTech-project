-- Seed data for regions (Mekong Delta regions for mapping)
INSERT INTO regions (region_code, region_name, province, lat, lon, description) VALUES
-- Can Tho region
('can_tho_1', 'Khu vực trung tâm Cần Thơ', 'Cần Thơ', 10.0379, 105.7869, 'Khu vực trồng dưa hấu và các loại trái cây khác'),
('can_tho_2', 'Cái Răng - Cần Thơ', 'Cần Thơ', 10.1234, 105.7234, 'Vùng trồng dưa hấu chính'),

-- Binh Thuan region
('binh_thuan_1', 'Phan Rang - Tháp Chàm', 'Bình Thuận', 11.5634, 108.9865, 'Vùng trồng thanh long sầu riêng'),
('binh_thuan_2', 'Bắc Bình', 'Bình Thuận', 11.2345, 108.7654, 'Vùng chuyên canh thanh long'),
('binh_thuan_3', 'Tuy Phong', 'Bình Thuận', 11.3567, 108.5432, 'Khu vực trồng dưa hấu và cam sanh'),

-- Tien Giang region
('tien_giang_1', 'Mỹ Tho', 'Tiền Giang', 10.3537, 106.3711, 'Vùng trồng dưa hấu chính'),
('tien_giang_2', 'Gò Công', 'Tiền Giang', 10.1523, 106.7234, 'Khu vực chuyên canh sầu riêng'),
('tien_giang_3', 'Cái Bè', 'Tiền Giang', 10.2456, 106.5432, 'Vùng trồng cam sanh và thanh long'),

-- Ben Tre region (mở rộng)
('ben_tre_1', 'Bến Tre', 'Bến Tre', 9.2426, 106.3766, 'Khu vực trồng dưa hấu'),

-- Kien Giang region (mở rộng)
('kien_giang_1', 'Rạch Giá', 'Kiên Giang', 10.0087, 104.9755, 'Khu vực trồng sầu riêng và thanh long');

-- Insert fruit types reference (if needed for dropdown)
-- This can be used for the UI to display available crops by region
