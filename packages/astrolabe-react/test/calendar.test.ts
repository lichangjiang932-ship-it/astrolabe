import { describe, expect, it } from 'vitest';
import { parseFlexibleDate } from '../src/components/Calendar';

describe('日期输入解析', () => {
  it('应接受标准格式', () => {
    const date = parseFlexibleDate('1990-05-15');
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(1990);
    expect(date?.getMonth()).toBe(4);
    expect(date?.getDate()).toBe(15);
  });

  it('应接受宽松格式（斜杠、点、不补零、紧凑）', () => {
    for (const input of ['1990-5-15', '1990/05/15', '1990.5.15', '19900515']) {
      const date = parseFlexibleDate(input);
      expect(date, `${input} 应被解析`).not.toBeNull();
      expect(date?.getFullYear()).toBe(1990);
      expect(date?.getMonth()).toBe(4);
      expect(date?.getDate()).toBe(15);
    }
  });

  it('应拒绝不存在的日期（Date 会自动进位）', () => {
    // 2 月 30 日不存在；Date 构造会进位到 3 月 2 日
    expect(parseFlexibleDate('2021-02-30')).toBeNull();
    expect(parseFlexibleDate('2021-02-29')).toBeNull(); // 2021 非闰年
    expect(parseFlexibleDate('2020-02-29')).not.toBeNull(); // 2020 闰年
    expect(parseFlexibleDate('2021-13-01')).toBeNull();
    expect(parseFlexibleDate('2021-00-10')).toBeNull();
    expect(parseFlexibleDate('2021-04-31')).toBeNull();
  });

  it('遵循公历整百年闰年规则，并支持四位数的早期年份', () => {
    expect(parseFlexibleDate('1900-02-29')).toBeNull();
    expect(parseFlexibleDate('2000-02-29')?.getDate()).toBe(29);
    expect(parseFlexibleDate('2100-02-29')).toBeNull();
    expect(parseFlexibleDate('0004-02-29')?.getFullYear()).toBe(4);
    expect(parseFlexibleDate('0000-01-01')).toBeNull();
  });

  it('接受全角和中文年月日格式，但不将错误日期顺延', () => {
    const date = parseFlexibleDate('　２０００年２月２９日　');
    expect([date?.getFullYear(), date?.getMonth(), date?.getDate()]).toEqual([2000, 1, 29]);
    expect(parseFlexibleDate('１９００／２／２９')).toBeNull();
  });

  it('应拒绝非法输入', () => {
    for (const input of ['', '   ', 'abc', '1990', '1990-05', '1990-05-15-01', '19-05-15']) {
      expect(parseFlexibleDate(input), `${input} 应被拒绝`).toBeNull();
    }
  });

  it('应容忍首尾空白', () => {
    expect(parseFlexibleDate('  1990-05-15  ')).not.toBeNull();
  });
});
