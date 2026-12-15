import { calculateIncomeTax, calculateMedicareLevy } from '@/lib/tax-engine';

describe('Australian Tax Engine', () => {
  describe('calculateIncomeTax - FY 2024-25 Brackets', () => {
    test('tax-free threshold: $0 income = $0 tax', () => {
      expect(calculateIncomeTax(0)).toBe(0);
    });

    test('tax-free threshold: $18,200 income = $0 tax', () => {
      expect(calculateIncomeTax(18200)).toBe(0);
    });

    test('negative income = $0 tax', () => {
      expect(calculateIncomeTax(-5000)).toBe(0);
    });

    test('$30,000 income = 16% on amount over $18,200', () => {
      // ($30,000 - $18,201 + 1) * 0.16 = $11,800 * 0.16 = $1,888
      const tax = calculateIncomeTax(30000);
      expect(tax).toBeCloseTo(1888, 0);
    });

    test('$45,000 income = top of 16% bracket', () => {
      // ($45,000 - $18,201 + 1) * 0.16 = $26,800 * 0.16 = $4,288
      const tax = calculateIncomeTax(45000);
      expect(tax).toBeCloseTo(4288, 0);
    });

    test('$90,000 income = 30% bracket', () => {
      // $4,288 + ($90,000 - $45,001 + 1) * 0.30 = $4,288 + $45,000 * 0.30 = $4,288 + $13,500 = $17,788
      const tax = calculateIncomeTax(90000);
      expect(tax).toBeCloseTo(17788, 0);
    });

    test('$135,000 income = top of 30% bracket', () => {
      // $4,288 + ($135,000 - $45,001 + 1) * 0.30 = $4,288 + $90,000 * 0.30 = $4,288 + $27,000 = $31,288
      const tax = calculateIncomeTax(135000);
      expect(tax).toBeCloseTo(31288, 0);
    });

    test('$150,000 income = 37% bracket', () => {
      // $31,288 + ($150,000 - $135,001 + 1) * 0.37 = $31,288 + $15,000 * 0.37 = $31,288 + $5,550 = $36,838
      const tax = calculateIncomeTax(150000);
      expect(tax).toBeCloseTo(36838, 0);
    });

    test('$190,000 income = top of 37% bracket', () => {
      // $31,288 + ($190,000 - $135,001 + 1) * 0.37 = $31,288 + $55,000 * 0.37 = $31,288 + $20,350 = $51,638
      const tax = calculateIncomeTax(190000);
      expect(tax).toBeCloseTo(51638, 0);
    });

    test('$250,000 income = 45% bracket', () => {
      // $51,638 + ($250,000 - $190,001 + 1) * 0.45 = $51,638 + $60,000 * 0.45 = $51,638 + $27,000 = $78,638
      const tax = calculateIncomeTax(250000);
      expect(tax).toBeCloseTo(78638, 0);
    });
  });

  describe('calculateMedicareLevy', () => {
    test('standard 2% levy on taxable income', () => {
      const levy = calculateMedicareLevy(100000, false, 365);
      expect(levy).toBeCloseTo(2000, 2);
    });

    test('exempt = $0 levy', () => {
      expect(calculateMedicareLevy(100000, true, 365)).toBe(0);
    });

    test('zero income = $0 levy', () => {
      expect(calculateMedicareLevy(0, false, 365)).toBe(0);
    });

    test('partial year exemption (182 days not exempt)', () => {
      // $100,000 * 0.02 * (182/365) = ~$997.26
      const levy = calculateMedicareLevy(100000, false, 182);
      expect(levy).toBeCloseTo(997.26, 0);
    });

    test('negative income = $0 levy', () => {
      expect(calculateMedicareLevy(-5000, false, 365)).toBe(0);
    });
  });
});
