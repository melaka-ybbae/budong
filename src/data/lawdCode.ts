export interface LawdCodeEntry {
  code: string;
  name: string;
  region: string;
}

// 서울 25개 구
export const SEOUL_CODES: LawdCodeEntry[] = [
  { code: '11110', name: '종로구', region: '서울' },
  { code: '11140', name: '중구', region: '서울' },
  { code: '11170', name: '용산구', region: '서울' },
  { code: '11200', name: '성동구', region: '서울' },
  { code: '11215', name: '광진구', region: '서울' },
  { code: '11230', name: '동대문구', region: '서울' },
  { code: '11260', name: '중랑구', region: '서울' },
  { code: '11290', name: '성북구', region: '서울' },
  { code: '11305', name: '강북구', region: '서울' },
  { code: '11320', name: '도봉구', region: '서울' },
  { code: '11350', name: '노원구', region: '서울' },
  { code: '11380', name: '은평구', region: '서울' },
  { code: '11410', name: '서대문구', region: '서울' },
  { code: '11440', name: '마포구', region: '서울' },
  { code: '11470', name: '양천구', region: '서울' },
  { code: '11500', name: '강서구', region: '서울' },
  { code: '11530', name: '구로구', region: '서울' },
  { code: '11545', name: '금천구', region: '서울' },
  { code: '11560', name: '영등포구', region: '서울' },
  { code: '11590', name: '동작구', region: '서울' },
  { code: '11620', name: '관악구', region: '서울' },
  { code: '11650', name: '서초구', region: '서울' },
  { code: '11680', name: '강남구', region: '서울' },
  { code: '11710', name: '송파구', region: '서울' },
  { code: '11740', name: '강동구', region: '서울' },
];

// 경기 주요 시
export const GYEONGGI_CODES: LawdCodeEntry[] = [
  { code: '41111', name: '수원시 장안구', region: '경기' },
  { code: '41113', name: '수원시 권선구', region: '경기' },
  { code: '41115', name: '수원시 팔달구', region: '경기' },
  { code: '41117', name: '수원시 영통구', region: '경기' },
  { code: '41131', name: '성남시 수정구', region: '경기' },
  { code: '41133', name: '성남시 중원구', region: '경기' },
  { code: '41135', name: '성남시 분당구', region: '경기' },
  { code: '41150', name: '의정부시', region: '경기' },
  { code: '41170', name: '안양시 만안구', region: '경기' },
  { code: '41173', name: '안양시 동안구', region: '경기' },
  { code: '41190', name: '부천시', region: '경기' },
  { code: '41210', name: '광명시', region: '경기' },
  { code: '41220', name: '평택시', region: '경기' },
  { code: '41250', name: '동두천시', region: '경기' },
  { code: '41271', name: '안산시 상록구', region: '경기' },
  { code: '41273', name: '안산시 단원구', region: '경기' },
  { code: '41281', name: '고양시 덕양구', region: '경기' },
  { code: '41285', name: '고양시 일산동구', region: '경기' },
  { code: '41287', name: '고양시 일산서구', region: '경기' },
  { code: '41290', name: '과천시', region: '경기' },
  { code: '41310', name: '구리시', region: '경기' },
  { code: '41360', name: '남양주시', region: '경기' },
  { code: '41370', name: '오산시', region: '경기' },
  { code: '41390', name: '시흥시', region: '경기' },
  { code: '41410', name: '군포시', region: '경기' },
  { code: '41430', name: '의왕시', region: '경기' },
  { code: '41450', name: '하남시', region: '경기' },
  { code: '41461', name: '용인시 처인구', region: '경기' },
  { code: '41463', name: '용인시 기흥구', region: '경기' },
  { code: '41465', name: '용인시 수지구', region: '경기' },
  { code: '41480', name: '파주시', region: '경기' },
  { code: '41500', name: '이천시', region: '경기' },
  { code: '41550', name: '김포시', region: '경기' },
  { code: '41570', name: '화성시', region: '경기' },
  { code: '41590', name: '광주시', region: '경기' },
];

export const ALL_CODES = [...SEOUL_CODES, ...GYEONGGI_CODES];

export function findByCode(code: string): LawdCodeEntry | undefined {
  return ALL_CODES.find(e => e.code === code);
}

export function findByName(name: string): LawdCodeEntry[] {
  return ALL_CODES.filter(e => e.name.includes(name));
}
