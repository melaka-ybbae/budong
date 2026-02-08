-- 아파트 단지 정보
CREATE TABLE apt_complex (
  id BIGSERIAL PRIMARY KEY,
  complex_name TEXT NOT NULL,
  address TEXT NOT NULL,
  dong TEXT,
  jibun TEXT,
  built_year INT,
  total_units INT,
  floor_area_ratio DECIMAL,
  building_coverage_ratio DECIMAL,
  lat DECIMAL,
  lng DECIMAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 실거래가
CREATE TABLE trade_history (
  id BIGSERIAL PRIMARY KEY,
  complex_id BIGINT REFERENCES apt_complex(id),
  deal_date DATE NOT NULL,
  deal_amount BIGINT NOT NULL, -- 만원 단위
  area DECIMAL NOT NULL, -- 전용면적 (㎡)
  floor INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 전월세
CREATE TABLE rent_history (
  id BIGSERIAL PRIMARY KEY,
  complex_id BIGINT REFERENCES apt_complex(id),
  deal_date DATE NOT NULL,
  rent_type TEXT NOT NULL, -- '전세' or '월세'
  deposit BIGINT NOT NULL, -- 보증금 (만원)
  monthly_rent BIGINT DEFAULT 0, -- 월세 (만원)
  area DECIMAL NOT NULL,
  floor INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_trade_complex ON trade_history(complex_id);
CREATE INDEX idx_trade_date ON trade_history(deal_date);
CREATE INDEX idx_rent_complex ON rent_history(complex_id);
CREATE INDEX idx_apt_address ON apt_complex(address);
