-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Users table (extends Supabase auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  district TEXT,
  province TEXT,
  role TEXT CHECK (role IN ('farmer', 'admin', 'analyst')) DEFAULT 'farmer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- IoT Devices table
CREATE TABLE IF NOT EXISTS iot_devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_name TEXT NOT NULL,
  device_key TEXT NOT NULL UNIQUE, -- for API authentication
  location TEXT,
  lat DECIMAL(10, 8),
  lon DECIMAL(11, 8),
  crop_type TEXT CHECK (crop_type IN ('thanh_long', 'sau_rieng', 'dua_hau', 'cam_sanh', 'other')) DEFAULT 'other',
  status TEXT CHECK (status IN ('active', 'inactive', 'error')) DEFAULT 'active',
  last_data_received TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- IoT Data (sensor readings)
CREATE TABLE IF NOT EXISTS iot_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES iot_devices(id) ON DELETE CASCADE,
  temperature DECIMAL(5, 2),
  humidity DECIMAL(5, 2),
  soil_moisture DECIMAL(5, 2),
  ph_level DECIMAL(4, 2),
  nitrogen DECIMAL(7, 3),
  potassium DECIMAL(7, 3),
  phosphorus DECIMAL(7, 3),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Regions table (for mapping)
CREATE TABLE IF NOT EXISTS regions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  region_code TEXT NOT NULL UNIQUE,
  region_name TEXT NOT NULL,
  province TEXT NOT NULL,
  lat DECIMAL(10, 8),
  lon DECIMAL(11, 8),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Price Data (market prices from scraping)
CREATE TABLE IF NOT EXISTS price_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crop_type TEXT NOT NULL CHECK (crop_type IN ('thanh_long', 'sau_rieng', 'dua_hau', 'cam_sanh')),
  location TEXT NOT NULL CHECK (location IN ('can_tho', 'binh_thuan', 'tien_giang')),
  price_per_kg DECIMAL(10, 3),
  unit TEXT DEFAULT 'kg',
  source TEXT,
  recorded_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Price Forecast
CREATE TABLE IF NOT EXISTS price_forecast (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crop_type TEXT NOT NULL CHECK (crop_type IN ('thanh_long', 'sau_rieng', 'dua_hau', 'cam_sanh')),
  location TEXT NOT NULL CHECK (location IN ('can_tho', 'binh_thuan', 'tien_giang')),
  forecast_date DATE NOT NULL,
  predicted_price DECIMAL(10, 3),
  price_trend TEXT CHECK (price_trend IN ('up', 'down', 'stable')),
  confidence_score DECIMAL(3, 2),
  forecast_reason TEXT,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Recommendations
CREATE TABLE IF NOT EXISTS ai_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id UUID REFERENCES iot_devices(id) ON DELETE CASCADE,
  recommendation_type TEXT CHECK (recommendation_type IN ('crop_recommendation', 'price_insight', 'risk_alert')),
  title TEXT NOT NULL,
  description TEXT,
  recommendation_text TEXT,
  metadata JSONB, -- store additional data like soil conditions, price trends, etc.
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_iot_devices_user_id ON iot_devices(user_id);
CREATE INDEX idx_iot_data_device_id ON iot_data(device_id);
CREATE INDEX idx_iot_data_recorded_at ON iot_data(recorded_at DESC);
CREATE INDEX idx_price_data_crop_location ON price_data(crop_type, location, recorded_date DESC);
CREATE INDEX idx_price_forecast_crop_location ON price_forecast(crop_type, location, forecast_date);
CREATE INDEX idx_ai_recommendations_user_id ON ai_recommendations(user_id);
CREATE INDEX idx_ai_recommendations_device_id ON ai_recommendations(device_id);
CREATE INDEX idx_regions_location ON regions(region_code);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE iot_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE iot_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_forecast ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view their own data"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for iot_devices
CREATE POLICY "Users can view their own devices"
  ON iot_devices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create devices"
  ON iot_devices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own devices"
  ON iot_devices FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own devices"
  ON iot_devices FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for iot_data
CREATE POLICY "Users can view their device data"
  ON iot_data FOR SELECT
  USING (
    device_id IN (
      SELECT id FROM iot_devices WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Device API can insert data"
  ON iot_data FOR INSERT
  WITH CHECK (true); -- Will be secured via device_key validation in API

-- RLS Policies for price_data (public read)
CREATE POLICY "Everyone can view price data"
  ON price_data FOR SELECT
  USING (true);

CREATE POLICY "Only admins can insert price data"
  ON price_data FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
  ));

-- RLS Policies for price_forecast (public read)
CREATE POLICY "Everyone can view price forecasts"
  ON price_forecast FOR SELECT
  USING (true);

CREATE POLICY "Only admins can insert forecasts"
  ON price_forecast FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
  ));

-- RLS Policies for ai_recommendations
CREATE POLICY "Users can view their own recommendations"
  ON ai_recommendations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can create recommendations"
  ON ai_recommendations FOR INSERT
  WITH CHECK (true); -- Will be called from backend service

-- RLS Policies for regions (public read)
CREATE POLICY "Everyone can view regions"
  ON regions FOR SELECT
  USING (true);
